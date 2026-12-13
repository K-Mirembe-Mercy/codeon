import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { FAQ_QUESTIONS, matchLocalFaq, STARTERS } from '../lib/assistantMatcher';
import { Markdown } from '../lib/markdown';
import { useSiteData } from '../lib/siteData';
import { Icon } from './Icon';

const OPEN_EVT = 'codeon:guide';
export function openGuide(question = '') {
  window.dispatchEvent(new CustomEvent(OPEN_EVT, { detail: question }));
}

interface Msg {
  role: 'user' | 'assistant';
  content: string;
  links?: { label: string; url: string }[];
}

const STORE = 'codeon-guide-v2';
const MAX = 1000;
const GREETING: Msg = {
  role: 'assistant',
  content:
    'Hello! Welcome to **CodeOn Ventures Ltd.** Ask me anything about membership, the Student Dev Agency, school outreach, hackathons, courses, or our impact — or browse **160+ FAQs** below.',
};

/** Glassmorphic AI Chat Widget incorporating codeon-assistant-chatbox.html + 162 FAQs + live /api/chat. */
export function ChatWidget() {
  const { data } = useSiteData();
  const s = data.settings;
  const [open, setOpen] = useState(false);
  const [showFaq, setShowFaq] = useState(false);
  const [faqQuery, setFaqQuery] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    try {
      const m = JSON.parse(sessionStorage.getItem(STORE) || 'null');
      return Array.isArray(m) && m.length ? m : [GREETING];
    } catch {
      return [GREETING];
    }
  });
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-30)));
    } catch {
      /* ignore */
    }
  }, [msgs]);

  useEffect(() => {
    if (!showFaq) listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, busy, showFaq]);

  useEffect(() => {
    if (open && !showFaq) setTimeout(() => taRef.current?.focus(), 60);
  }, [open, showFaq]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return FAQ_QUESTIONS;
    return FAQ_QUESTIONS.filter((item) => item.q.toLowerCase().includes(q) || item.topic.toLowerCase().includes(q));
  }, [faqQuery]);

  const send = async (raw: string) => {
    const message = raw.trim().slice(0, MAX);
    if (!message || busy) return;
    setShowFaq(false);
    const history = msgs
      .filter((m) => m !== GREETING)
      .slice(-8)
      .map(({ role, content }) => ({ role, content }));
    setMsgs((m) => [...m, { role: 'user', content: message }]);
    setText('');
    setBusy(true);
    const t = setTimeout(() => setSlow(true), 2200);
    try {
      const r = await api<{ reply: string; links: { label: string; url: string }[] }>('/api/chat', {
        method: 'POST',
        body: { message, history },
        timeoutMs: 12000,
      });
      setMsgs((m) => [...m, { role: 'assistant', content: r.reply, links: r.links }]);
    } catch {
      // Fall back smoothly to our client-side 162-FAQ + slang/typo matcher so visitors never hit a dead end
      const local = matchLocalFaq(message, data);
      setMsgs((m) => [...m, { role: 'assistant', content: local.reply, links: local.links }]);
    } finally {
      clearTimeout(t);
      setSlow(false);
      setBusy(false);
    }
  };

  const sendRef = useRef(send);
  sendRef.current = send;

  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent).detail as string;
      if (q) void sendRef.current(q);
    };
    window.addEventListener(OPEN_EVT, onOpen);
    return () => window.removeEventListener(OPEN_EVT, onOpen);
  }, []);

  const reset = () => {
    setMsgs([GREETING]);
    setShowFaq(false);
  };

  return (
    <>
      <button
        type="button"
        className={`codeon-launcher ${open ? 'is-active' : ''}`}
        aria-label={open ? 'Close CodeOn Assistant' : 'Open CodeOn Assistant'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="icon-chat">
          <Icon name="sparkles" size={24} />
        </span>
        <span className="icon-close">
          <Icon name="close" size={24} />
        </span>
      </button>

      <div
        className={`codeon-panel ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-label="CodeOn Assistant Chat"
        aria-hidden={!open}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
        }}
      >
        <div className="codeon-header">
          <div className="codeon-header-brand">
            <div className="codeon-avatar">
              <img src="/assets/home/avatar.png" alt="" width={36} height={36} />
              <span className="codeon-avatar-status" title="Online — Here to help" />
            </div>
            <div className="codeon-header-title">
              <h3>CodeOn Assistant</h3>
              <span>Here to help · Kampala, Uganda</span>
            </div>
          </div>
          <div className="codeon-header-actions">
            <button
              type="button"
              className={`codeon-faq-toggle ${showFaq ? 'is-active' : ''}`}
              onClick={() => setShowFaq((v) => !v)}
              title="Browse all 162 frequently asked questions"
            >
              {showFaq ? 'Back to chat' : `FAQs (${FAQ_QUESTIONS.length})`}
            </button>
            <button
              type="button"
              className="codeon-btn-icon"
              onClick={reset}
              aria-label="Start new conversation"
              title="New conversation"
            >
              <Icon name="refresh" size={17} />
            </button>
            <button
              type="button"
              className="codeon-btn-icon"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              title="Close"
            >
              <Icon name="close" size={17} />
            </button>
          </div>
        </div>

        <div className="codeon-fallback-bar">
          <span>Direct links:</span>
          <div className="codeon-fallback-actions">
            <a href={s.whatsapp_url} target="_blank" rel="noopener" className="codeon-fallback-link">
              <Icon name="message" size={14} /> WhatsApp
            </a>
            <Link to="/contact" className="codeon-fallback-link" onClick={() => setOpen(false)}>
              <Icon name="mail" size={14} /> Contact
            </Link>
          </div>
        </div>

        {showFaq ? (
          <div className="codeon-faq-drawer">
            <div className="codeon-faq-search">
              <Icon name="search" size={16} />
              <input
                type="search"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder={`Filter ${FAQ_QUESTIONS.length} questions…`}
                aria-label="Filter frequently asked questions"
              />
            </div>
            <div className="codeon-faq-list">
              {filteredFaqs.length === 0 ? (
                <div className="muted" style={{ padding: '16px', textAlign: 'center', fontSize: '0.88rem' }}>
                  No matching question — type it in the chat box below and ask directly!
                </div>
              ) : (
                filteredFaqs.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="codeon-faq-item"
                    onClick={() => void send(item.q)}
                  >
                    <span>{item.q}</span>
                    <Icon name="arrow" size={14} />
                  </button>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="codeon-messages" ref={listRef} role="log" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`codeon-msg ${m.role === 'user' ? 'codeon-msg-user' : 'codeon-msg-assistant'}`}>
                {m.role === 'assistant' ? <Markdown source={m.content} className="" /> : m.content}
                {m.links && m.links.length > 0 && (
                  <div className="codeon-chips" style={{ marginTop: 8 }}>
                    {m.links.map((l) => (
                      <Link key={l.url} to={l.url} className="codeon-chip" onClick={() => setOpen(false)}>
                        {l.label} →
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="codeon-msg codeon-msg-assistant">
                <div className="codeon-typing">
                  <span />
                  <span />
                  <span />
                </div>
                {slow && <small className="muted">CodeOn Assistant is thinking…</small>}
              </div>
            )}
          </div>
        )}

        <nav className="codeon-quick-bar" aria-label="Suggested questions">
          {STARTERS.map((st) => (
            <button key={st.label} type="button" className="codeon-chip" onClick={() => void send(st.q)}>
              {st.label}
            </button>
          ))}
        </nav>

        <div className="codeon-footer">
          <form
            className="codeon-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              void send(text);
            }}
          >
            <textarea
              ref={taRef}
              className="codeon-textarea"
              rows={1}
              maxLength={MAX}
              value={text}
              placeholder="Ask a question about CodeOn…"
              aria-label="Message CodeOn Assistant"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void send(text);
                }
              }}
            />
            <button type="submit" className="codeon-send-btn" aria-label="Send message" disabled={!text.trim() || busy}>
              <Icon name="send" size={18} />
            </button>
          </form>
          <div className="codeon-input-meta">
            <span className="codeon-privacy-note">CodeOn Ventures Ltd. · Build. Solve. Belong.</span>
            <span className="codeon-char-count">
              {text.length}/{MAX}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
