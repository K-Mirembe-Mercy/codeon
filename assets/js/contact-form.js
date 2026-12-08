/**
 * CodeOn Shared Inquiry & Lead Form Handler (assets/js/contact-form.js)
 * Handles #contactForm, #agencyBriefForm, and #schoolSessionForm uniformly
 * with accessible client-side validation, loading states, and fallback routing.
 */
(function() {
  'use strict';

  const WHATSAPP_NUM = window.CODEON_WHATSAPP || '+256 777 435942';
  const WHATSAPP_URL = window.CODEON_WHATSAPP_URL || 'https://wa.me/256777435942?text=Hello%20CodeOn%2C%20I%27d%20like%20to%20ask%20about...';

  function isValidContact(value) {
    const trimmed = value.trim();
    if (trimmed.length < 5) return false;
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    const digits = trimmed.replace(/\D/g, '');
    const looksLikePhone = digits.length >= 7 && /^[+\d\s().-]+$/.test(trimmed);
    return looksLikeEmail || looksLikePhone;
  }

  function ensureErrorSlot(field) {
    const group = field.closest('.form-group');
    if (!group) return null;
    let errEl = group.querySelector('.field-error');
    if (!errEl) {
      errEl = document.createElement('span');
      errEl.className = 'field-error';
      errEl.id = `${field.id || field.name}-error`;
      group.appendChild(errEl);
    }
    field.setAttribute('aria-describedby', errEl.id);
    return errEl;
  }

  function setFieldError(field, message) {
    const errEl = ensureErrorSlot(field);
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      if (errEl) {
        errEl.textContent = message;
        errEl.classList.add('visible');
      }
    } else {
      field.removeAttribute('aria-invalid');
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.remove('visible');
      }
    }
  }

  function showStatus(statusEl, msg, type, isHtml) {
    if (!statusEl) return;
    statusEl.setAttribute('role', type === 'error' ? 'alert' : 'status');
    statusEl.setAttribute('aria-live', 'polite');
    if (isHtml) {
      statusEl.innerHTML = msg;
    } else {
      statusEl.textContent = msg;
    }
    statusEl.className = 'form-status status-' + type;
    statusEl.style.display = 'block';
  }

  function clearStatus(statusEl) {
    if (!statusEl) return;
    statusEl.style.display = 'none';
    statusEl.className = 'form-status';
    statusEl.textContent = '';
  }

  function attachLeadForm(config) {
    const form = document.getElementById(config.formId);
    if (!form) return;

    const statusEl = document.getElementById(config.statusId);
    const submitBtn = document.getElementById(config.submitId);
    const defaultBtnHtml = submitBtn ? submitBtn.innerHTML : 'Send';

    form.setAttribute('novalidate', 'novalidate');

    form.querySelectorAll('input, select, textarea').forEach(field => {
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
          setFieldError(field, '');
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearStatus(statusEl);

      const formData = new FormData(form);
      const payload = config.buildPayload(formData);
      let firstInvalid = null;

      // Clear previous errors
      form.querySelectorAll('[aria-invalid="true"]').forEach(el => setFieldError(el, ''));

      const validate = (fieldName, ok, msg) => {
        const el = form.elements[fieldName];
        if (!el) return;
        if (!ok) {
          setFieldError(el, msg);
          if (!firstInvalid) firstInvalid = el;
        }
      };

      if (config.extraChecks) {
        config.extraChecks(formData, validate);
      }

      validate('name', payload.name.length >= 2, 'Please enter your name (at least 2 characters).');
      validate('contact', isValidContact(payload.contact), 'Please enter a valid email address or phone/WhatsApp number.');
      validate('need', payload.need.length >= 5, 'Please share a brief description (at least 5 characters).');

      if (firstInvalid) {
        showStatus(statusEl, 'Please review the highlighted fields below before submitting.', 'error', false);
        firstInvalid.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
        submitBtn.textContent = config.loadingText || 'Sending inquiry...';
      }

      try {
        const res = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (res.ok && data.success) {
          form.reset();
          const successMsg = config.successMessage(data, payload);
          showStatus(statusEl, successMsg, 'success', false);
        } else {
          throw new Error(data.error || 'Failed to submit inquiry.');
        }
      } catch (err) {
        const arm = (payload.arm || 'agency').toLowerCase();
        let emailTarget = 'info@codeondigital.com';
        if (arm === 'school') emailTarget = 'school@codeondigital.com';
        if (arm === 'chapter') emailTarget = 'chapter@codeondigital.com';

        showStatus(
          statusEl,
          `Unable to send via automated gateway right now. You can email us directly at <a href="mailto:${emailTarget}" class="text-accent" style="text-decoration:underline;">${emailTarget}</a> or reach us on WhatsApp: <a href="${WHATSAPP_URL}" target="_blank" rel="noopener" class="text-accent" style="text-decoration:underline;">${WHATSAPP_NUM}</a>.`,
          'error',
          true
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.removeAttribute('aria-busy');
          submitBtn.innerHTML = defaultBtnHtml;
        }
      }
    });
  }

  // Contact page form
  attachLeadForm({
    formId: 'contactForm',
    statusId: 'contactFormStatus',
    submitId: 'contactSubmitBtn',
    loadingText: 'Sending inquiry...',
    buildPayload: (fd) => ({
      arm: (fd.get('arm') || 'agency').toString().trim(),
      name: (fd.get('name') || '').toString().trim(),
      contact: (fd.get('contact') || '').toString().trim(),
      organization: (fd.get('organization') || '').toString().trim(),
      need: (fd.get('need') || '').toString().trim(),
      _hp: (fd.get('_hp') || '').toString()
    }),
    successMessage: (data) =>
      `Thank you! Your inquiry has been routed directly to ${data.destinationEmail || 'the CodeOn team'}. We will be in touch shortly.`
  });

  // Agency page brief builder
  attachLeadForm({
    formId: 'agencyBriefForm',
    statusId: 'briefFormStatus',
    submitId: 'briefSubmitBtn',
    loadingText: 'Submitting project brief...',
    buildPayload: (fd) => {
      const scope = (fd.get('need') || '').toString().trim();
      return {
        arm: 'agency',
        name: (fd.get('name') || '').toString().trim(),
        contact: (fd.get('contact') || '').toString().trim(),
        organization: (fd.get('organization') || '').toString().trim(),
        need: scope.length >= 5
          ? `Type: ${fd.get('projectType')} | Timeline: ${fd.get('timeline')} | Budget: ${fd.get('budget')} | Scope: ${scope}`
          : scope,
        _hp: (fd.get('_hp') || '').toString()
      };
    },
    successMessage: () =>
      'Thank you! Your project brief has been routed to Justin and our agency team. We will review and reach out within 24 hours.'
  });

  // Outreach page school visit request
  attachLeadForm({
    formId: 'schoolSessionForm',
    statusId: 'schoolFormStatus',
    submitId: 'schoolSubmitBtn',
    loadingText: 'Submitting request...',
    extraChecks: (fd, validate) => {
      const org = (fd.get('organization') || '').toString().trim();
      const district = (fd.get('district') || '').toString().trim();
      validate('organization', org.length >= 2, 'Please enter your school name.');
      validate('district', district.length >= 2, 'Please enter the district in Uganda.');
    },
    buildPayload: (fd) => {
      const org = (fd.get('organization') || '').toString().trim();
      const district = (fd.get('district') || '').toString().trim();
      const notes = (fd.get('need') || '').toString().trim();
      return {
        arm: 'school',
        name: (fd.get('name') || '').toString().trim(),
        contact: (fd.get('contact') || '').toString().trim(),
        organization: district ? `${org} (${district})` : org,
        need: `Age Group: ${fd.get('ageGroup')} | Term: ${fd.get('term')}${notes ? ' | Notes: ' + notes : ''}`,
        _hp: (fd.get('_hp') || '').toString()
      };
    },
    successMessage: () =>
      'Thank you! Your school visit request has been sent to Evelyne & Ramathan. We will be in touch shortly.'
  });
})();
