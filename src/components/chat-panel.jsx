import { useCallback, useEffect, useRef, useState } from 'react';
import { LifeBuoy, MessageSquareText, Send, UserRound } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';

function mergeMessages(existing, incoming) {
  const byId = new Map(existing.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort(
    (left, right) => new Date(left.createdAt) - new Date(right.createdAt)
  );
}

export default function ChatPanel({ threads, initialThreadId, supportHref, onChanged }) {
  const { user } = useAuth();
  const [activeId, setActiveId] = useState(initialThreadId || threads[0]?.id || '');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const [page, setPage] = useState(1);
  const [hasEarlier, setHasEarlier] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const scrollRef = useRef(null);
  const preserveScrollRef = useRef(null);
  const active = threads.find((thread) => thread.id === activeId);

  const fetchMessages = useCallback(async (threadId, quiet = false) => {
    if (!threadId) return;
    if (!quiet) setLoading(true);
    try {
      const result = await api(`/api/chat/${threadId}?page=1&limit=50`);
      setMessages((current) => quiet
        ? mergeMessages(current, result.messages || [])
        : result.messages || []);
      if (!quiet) {
        setPage(1);
        setHasEarlier(Boolean(result.pagination?.hasNextPage));
      }
      setError('');
    } catch (err) {
      if (!quiet) setError(err.message || 'This conversation is unavailable.');
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  async function loadEarlier() {
    if (!activeId || loadingEarlier || !hasEarlier) return;
    setLoadingEarlier(true);
    setError('');
    const node = scrollRef.current;
    if (node) preserveScrollRef.current = { height: node.scrollHeight, top: node.scrollTop };
    try {
      const nextPage = page + 1;
      const result = await api(`/api/chat/${activeId}?page=${nextPage}&limit=50`);
      setMessages((current) => mergeMessages(result.messages || [], current));
      setPage(nextPage);
      setHasEarlier(Boolean(result.pagination?.hasNextPage));
    } catch (err) {
      preserveScrollRef.current = null;
      setError(err.message || 'Earlier messages could not be loaded.');
    } finally {
      setLoadingEarlier(false);
    }
  }

  useEffect(() => {
    fetchMessages(activeId);
  }, [activeId, fetchMessages]);

  useEffect(() => {
    if (!activeId) return undefined;
    const timer = window.setInterval(() => fetchMessages(activeId, true), 5000);
    return () => window.clearInterval(timer);
  }, [activeId, fetchMessages]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    if (preserveScrollRef.current) {
      const previous = preserveScrollRef.current;
      node.scrollTop = node.scrollHeight - previous.height + previous.top;
      preserveScrollRef.current = null;
      return;
    }
    node.scrollTop = node.scrollHeight;
  }, [messages]);

  async function send(event) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || !activeId || sending) return;
    setSending(true);
    setError('');
    try {
      await api(`/api/chat/${activeId}`, { method: 'POST', body: { body } });
      setDraft('');
      await fetchMessages(activeId, true);
      if (onChanged) onChanged();
    } catch (err) {
      setError(err.message || 'Message could not be sent.');
    } finally {
      setSending(false);
    }
  }

  async function toggleStatus() {
    if (!active) return;
    try {
      await api(`/api/chat/${active.id}/status`, {
        method: 'PATCH',
        body: { status: active.status === 'Resolved' ? 'Open' : 'Resolved' },
      });
      if (onChanged) onChanged();
    } catch (err) {
      setError(err.message || 'Unable to update this conversation.');
    }
  }

  return (
    <div className="chat-layout">
      <aside className="chat-threads">
        <div className="chat-threads-head"><span className="ws-eyebrow">CONVERSATIONS</span><strong>{threads.length}</strong></div>
        {threads.map((thread) => (
          <button
            key={thread.id}
            type="button"
            className={`chat-thread ${thread.id === activeId ? 'active' : ''}`}
            onClick={() => {
              setActiveId(thread.id);
              setMessages([]);
              setPage(1);
              setHasEarlier(false);
              setError('');
            }}
          >
            <span className={`chat-avatar ${thread.kind === 'support' ? 'support' : ''}`}>
              {thread.kind === 'support' ? <LifeBuoy size={17} /> : <UserRound size={17} />}
            </span>
            <span className="chat-thread-copy">
              <strong>{thread.name}</strong>
              <small>{thread.preview}</small>
              <em>{thread.updatedAt}</em>
            </span>
          </button>
        ))}
        {supportHref && <a className="chat-support-link" href={supportHref}><LifeBuoy size={16} /> Message customer care</a>}
      </aside>
      <section className="chat-window">
        {active ? (
          <>
            <header className="chat-window-head">
              <span className={`chat-avatar ${active.kind === 'support' ? 'support' : ''}`}>
                {active.kind === 'support' ? <LifeBuoy size={18} /> : <UserRound size={18} />}
              </span>
              <div><strong>{active.name}</strong><small>{active.kind === 'support' ? 'Customer care · Usually replies here' : active.subject}</small></div>
              {active.kind === 'support' && <span className="ws-badge open"><span />{active.status}</span>}
              <button type="button" className="chat-resolve-button" onClick={toggleStatus}>
                {active.status === 'Resolved' ? 'Reopen' : 'Resolve'}
              </button>
            </header>
            <div className="chat-messages" ref={scrollRef}>
              {hasEarlier && (
                <button
                  type="button"
                  className="chat-load-earlier"
                  onClick={loadEarlier}
                  disabled={loadingEarlier}
                >
                  {loadingEarlier ? 'Loading…' : 'Load earlier messages'}
                </button>
              )}
              {loading && !messages.length ? <div className="chat-loading">Loading conversation…</div> : null}
              {messages.map((message) => (
                <div key={message.id} className={`chat-message ${message.senderId === user?.id ? 'mine' : 'theirs'}`}>
                  <div className="chat-bubble">{message.body}</div>
                  <span className="chat-meta">{message.sender} · {new Date(message.createdAt).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              ))}
              {!loading && !messages.length ? <div className="chat-empty-thread">No messages yet. Send a message below to start this conversation.</div> : null}
            </div>
            {error && <div className="chat-error">{error}</div>}
            <form className="chat-composer" onSubmit={send}>
              <textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" rows={2} maxLength={2000} />
              <button className="ws-btn ws-btn-primary" type="submit" disabled={sending || !draft.trim()}>
                {sending ? 'Sending…' : 'Send'} <Send size={15} />
              </button>
            </form>
          </>
        ) : (
          <div className="chat-window-empty">
            <span><MessageSquareText size={26} /></span>
            <h2>Your messages live here</h2>
            <p>Start a conversation from a professional’s profile, or message customer care for help with a booking.</p>
            {supportHref && <a className="ws-btn ws-btn-primary" href={supportHref}>Message customer care</a>}
          </div>
        )}
      </section>
    </div>
  );
}
