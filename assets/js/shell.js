/**
 * CodeOn App-Shell & Navigation Management (assets/js/shell.js)
 * Manages desktop sidebar, mobile accessible drawer, floating topbar,
 * mobile bottom dock, events bell, path selector, and global configs.
 */

window.CODEON_WHATSAPP = "+256 777 435942";
window.CODEON_WHATSAPP_URL = "https://wa.me/256777435942?text=Hello%20CodeOn%2C%20I%27d%20like%20to%20ask%20about...";
window.NAV_LAYOUT = window.NAV_LAYOUT || "sidebar"; // "sidebar" | "topbar"

(function() {
  'use strict';

  if (window.NAV_LAYOUT === "topbar") {
    document.documentElement.classList.add("layout-topbar");
  }

  // ── Active nav highlighting (sidebar links + mobile dock items) ──
  const currentPage = location.pathname.split('/').pop() || 'index.html';

  function markActiveLinks(containerSelector, itemSelector) {
    const root = document.querySelector(containerSelector);
    if (!root) return;
    root.querySelectorAll(itemSelector).forEach(link => {
      const href = (link.getAttribute('href') || '').replace(/^\.?\//, '');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });
  }

  markActiveLinks('.app-sidebar', '.sidebar-link');
  markActiveLinks('.floating-bottom-dock', '.dock-item');

  // ── Desktop Sidebar Collapse ──
  const sidebar = document.getElementById("appSidebar");
  const collapseBtn = document.getElementById("sidebarCollapseBtn");

  if (sidebar && collapseBtn) {
    try {
      if (localStorage.getItem("codeon-sidebar-collapsed") === "true") {
        sidebar.classList.add("collapsed");
        collapseBtn.setAttribute("aria-expanded", "false");
      } else {
        collapseBtn.setAttribute("aria-expanded", "true");
      }
    } catch (e) {}

    collapseBtn.addEventListener("click", () => {
      const collapsed = sidebar.classList.toggle("collapsed");
      collapseBtn.setAttribute("aria-expanded", collapsed ? "false" : "true");
      try {
        localStorage.setItem("codeon-sidebar-collapsed", String(collapsed));
      } catch (e) {}
    });
  }

  // ── Accessible Mobile Navigation Drawer (Organization + Connect groups) ──
  const menuBtn = document.getElementById("mobileMenuBtn");
  if (menuBtn && sidebar) {
    const backdrop = document.createElement("div");
    backdrop.className = "mobile-drawer-backdrop";
    backdrop.id = "mobileNavDrawer";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Navigation menu");
    backdrop.setAttribute("aria-hidden", "true");

    const sidebarNavHtml = sidebar.querySelector(".sidebar-nav")?.innerHTML || "";
    const regCardHtml = sidebar.querySelector(".sidebar-bottom-card")?.outerHTML || "";

    backdrop.innerHTML = `
      <div class="mobile-drawer">
        <div>
          <div class="mobile-drawer-header">
            <a href="index.html" class="sidebar-brand">
              <img src="images/logo-dark.png" class="brand-logo logo-dark" alt="CodeOn logo" width="32" height="32" loading="lazy">
              <img src="images/logo-light.png" class="brand-logo logo-light" alt="CodeOn logo" width="32" height="32" loading="lazy">
              <span>CodeOn</span>
            </a>
            <button type="button" class="icon-btn" id="mobileDrawerClose" aria-label="Close navigation menu">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <nav class="mobile-drawer-nav" aria-label="Mobile Menu Navigation">
            ${sidebarNavHtml}
            <div class="sidebar-links" style="margin-top:4px;">
              <button type="button" class="sidebar-link mobile-drawer-btn-link" id="drawerAskGuideBtn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>
                <span>Ask CodeOn Guide</span>
              </button>
            </div>
          </nav>
        </div>
        ${regCardHtml}
      </div>
    `;

    document.body.appendChild(backdrop);

    const closeBtn = backdrop.querySelector("#mobileDrawerClose");
    const askGuideBtn = backdrop.querySelector("#drawerAskGuideBtn");
    let previousFocus = null;

    function openDrawer() {
      previousFocus = document.activeElement;
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
      menuBtn.setAttribute("aria-expanded", "true");
      document.body.classList.add("scroll-locked");
      setTimeout(() => closeBtn && closeBtn.focus(), 40);
    }

    function closeDrawer() {
      if (!backdrop.classList.contains("is-open")) return;
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
      menuBtn.setAttribute("aria-expanded", "false");
      document.body.classList.remove("scroll-locked");
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus();
      } else {
        menuBtn.focus();
      }
    }

    menuBtn.addEventListener("click", () => {
      if (backdrop.classList.contains("is-open")) closeDrawer();
      else openDrawer();
    });

    closeBtn?.addEventListener("click", closeDrawer);

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeDrawer();
    });

    backdrop.querySelectorAll("a.sidebar-link").forEach(link => {
      link.addEventListener("click", closeDrawer);
    });

    askGuideBtn?.addEventListener("click", () => {
      closeDrawer();
      if (window.__CodeOnGuide && typeof window.__CodeOnGuide.open === "function") {
        window.__CodeOnGuide.open();
      }
    });

    backdrop.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.key === "Tab") {
        const focusables = backdrop.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // ── Check data/events.json for upcoming events ──
  const bellBtn = document.getElementById("eventsBellBtn");
  if (bellBtn) {
    fetch("data/events.json")
      .then(r => r.json())
      .then(data => {
        if (data && Array.isArray(data.upcoming) && data.upcoming.length > 0) {
          bellBtn.classList.add("has-event");
          bellBtn.setAttribute("title", `${data.upcoming.length} upcoming CodeOn event(s)`);
        }
      })
      .catch(() => {});
  }

  // ── Pause aurora animation on hidden tab ──
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      document.body.classList.add("tab-hidden");
    } else {
      document.body.classList.remove("tab-hidden");
    }
  });

  // ── Time-aware greeting on homepage ──
  const greetingEl = document.getElementById("heroTimeGreeting");
  if (greetingEl) {
    const hour = new Date().getHours();
    let timeGreeting = "Good day";
    if (hour >= 5 && hour < 12) timeGreeting = "Good morning";
    else if (hour >= 12 && hour < 17) timeGreeting = "Good afternoon";
    else if (hour >= 17 && hour < 22) timeGreeting = "Good evening";
    else timeGreeting = "Welcome tonight";

    greetingEl.textContent = `${timeGreeting}, welcome to CodeOn`;
  }

  // ── "Choose your path" segmented selector on homepage ──
  const pathButtons = document.querySelectorAll("[data-path-btn]");
  const armCards = document.querySelectorAll(".arm-card");

  function highlightPath(targetPath) {
    if (!targetPath) return;
    try {
      sessionStorage.setItem("codeon-user-path", targetPath);
    } catch (e) {}

    pathButtons.forEach(btn => {
      const isMatch = btn.getAttribute("data-path-btn") === targetPath;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });

    armCards.forEach(card => {
      const cardPath = card.getAttribute("data-arm-path");
      const existingBadge = card.querySelector(".your-path-badge");
      if (cardPath === targetPath) {
        card.classList.add("path-highlighted");
        if (!existingBadge) {
          const badge = document.createElement("span");
          badge.className = "badge your-path-badge";
          badge.textContent = "Your Path";
          badge.style.position = "absolute";
          badge.style.top = "14px";
          badge.style.right = "14px";
          badge.style.zIndex = "2";
          card.appendChild(badge);
        }
      } else {
        card.classList.remove("path-highlighted");
        if (existingBadge) existingBadge.remove();
      }
    });
  }

  if (pathButtons.length > 0) {
    pathButtons.forEach(btn => {
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", () => {
        highlightPath(btn.getAttribute("data-path-btn"));
      });
    });

    try {
      const savedPath = sessionStorage.getItem("codeon-user-path");
      if (savedPath) highlightPath(savedPath);
    } catch (e) {}
  }

  // ── Impact section toggle (reads data/impact.json) ──
  const impactSection = document.getElementById("impactDataSection");
  if (impactSection) {
    fetch("data/impact.json")
      .then(r => r.json())
      .then(data => {
        if (!data || !data.verified || !data.metrics || Object.keys(data.metrics).length === 0) {
          impactSection.style.display = "none";
          return;
        }
        impactSection.style.display = "block";
      })
      .catch(() => {
        impactSection.style.display = "none";
      });
  }
})();
