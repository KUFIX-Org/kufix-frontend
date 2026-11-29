import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCheck,
  FileText,
  LifeBuoy,
  MapPin,
  MessageSquarePlus,
  MessageSquareText,
  MoreVertical,
  Paperclip,
  Search,
  Send,
  Star,
  UserRound,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { api, apiUrl } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';

function mergeMessages(existing, incoming) {
  const byId = new Map(existing.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort(
    (left, right) => new Date(left.createdAt) - new Date(right.createdAt)
  );
}

function playAlertChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch {
    // ignore audio restrictions
  }
}

export default function ChatPanel({
  threads,
  initialThreadId,
  bookings = [],
  providers = [],
  fullScreen = false,
  newChatOpen = false,
  unreadThreadIds = [],
  onToggleNewChat,
  onStartProviderChat,
  onThreadRead,
  onMarkAllRead,
  onChanged,
}) {
  const { user } = useAuth();
  const prefsKey = `kufix_chat_prefs_${user?.id || 'guest'}`;
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(prefsKey) || '{}');
      return {
        filter: saved.filter || 'all',
        enterToSend: saved.enterToSend ?? true,
        soundAlerts: saved.soundAlerts ?? true,
        showResolved: saved.showResolved ?? true,
      };
    } catch {
      return { filter: 'all', enterToSend: true, soundAlerts: true, showResolved: true };
    }
  });
  const [activeId, setActiveId] = useState(initialThreadId || threads[0]?.id || '');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const [page, setPage] = useState(1);
  const [hasEarlier, setHasEarlier] = useState(false);
  const [sending, setSending] = useState(false);
  const [startingId, setStartingId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [sharedDetail, setSharedDetail] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [locationDraft, setLocationDraft] = useState(user?.location || '');
  const fileInputRef = useRef(null);
  const menuRef = useRef(null);
  const onThreadReadRef = useRef(onThreadRead);
  onThreadReadRef.current = onThreadRead;
  const lastMsgCountRef = useRef(0);
  const scrollRef = useRef(null);
  const preserveScrollRef = useRef(null);
  const active = threads.find((thread) => thread.id === activeId);

  function updatePref(patch) {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(prefsKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  useEffect(() => {
    if (!menuOpen) return undefined;
    function onDocClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [menuOpen]);

  useEffect(() => {
    if (initialThreadId && threads.some((thread) => thread.id === initialThreadId)) {
      setActiveId(initialThreadId);
    } else if (!activeId && threads[0]?.id) {
      setActiveId(threads[0].id);
    }
  }, [initialThreadId, threads, activeId]);

  const fetchMessages = useCallback(async (threadId, quiet = false) => {
    if (!threadId) return;
    if (!quiet) setLoading(true);
    try {
      const result = await api(`/api/chat/${threadId}?page=1&limit=50`);
      const incoming = result.messages || [];
      if (quiet && prefs.soundAlerts && incoming.length > lastMsgCountRef.current) {
        const latest = incoming[incoming.length - 1];
        if (latest && latest.senderId !== user?.id) playAlertChime();
      }
      lastMsgCountRef.current = incoming.length;
      setMessages((current) => (quiet ? mergeMessages(current, incoming) : incoming));
      setError('');
    } catch (err) {
      if (!quiet) setError(err.message || 'This conversation is unavailable.');
    } finally {
      if (!quiet) setLoading(false);
    }
  }, [prefs.soundAlerts, user?.id]);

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
    if (activeId && onThreadReadRef.current) onThreadReadRef.current(activeId);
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
    event?.preventDefault();
    const body = draft.trim();
    if ((!body && !attachment && !sharedDetail) || !activeId || sending) return;
    setSending(true);
    setError('');
    try {
      if (attachment) {
        const form = new FormData();
        if (body) form.append('body', body);
        if (sharedDetail) form.append('metadata', JSON.stringify(sharedDetail));
        form.append('attachment', attachment);
        await api(`/api/chat/${activeId}`, { method: 'POST', body: form });
      } else {
        await api(`/api/chat/${activeId}`, {
          method: 'POST',
          body: { body, ...(sharedDetail ? { metadata: sharedDetail } : {}) },
        });
      }
      setDraft('');
      setAttachment(null);
      setSharedDetail(null);
      setShareOpen(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      await fetchMessages(activeId, true);
      if (onChanged) onChanged();
    } catch (err) {
      setError(err.message || 'Message could not be sent.');
    } finally {
      setSending(false);
    }
  }

  function attachLocation() {
    const area = locationDraft.trim();
    if (!area) return;
    setSharedDetail({ type: 'location', title: 'Service location', area });
    setShareOpen(false);
  }

  function attachBooking(booking) {
    setSharedDetail({
      type: 'booking',
      refId: booking.id,
      title: booking.service,
      summary: `${booking.date} at ${booking.time} · ${booking.status}`,
      area: booking.location,
      amount: booking.price || null,
    });
    setShareOpen(false);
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

  async function handleStartProvider(providerId) {
    if (!onStartProviderChat || startingId) return;
    setStartingId(providerId);
    setError('');
    try {
      const threadId = await onStartProviderChat(providerId);
      if (threadId) setActiveId(threadId);
      setSearchQuery('');
    } catch (err) {
      setError(err.message || 'Unable to start conversation.');
    } finally {
      setStartingId('');
    }
  }

  const q = searchQuery.trim().toLowerCase();
  const unreadSet = new Set(unreadThreadIds);
  const filteredThreads = threads.filter((t) => {
    if (!prefs.showResolved && prefs.filter !== 'resolved' && t.status === 'Resolved') return false;
    if (prefs.filter === 'unread' && !unreadSet.has(t.id)) return false;
    if (prefs.filter === 'open' && t.status === 'Resolved') return false;
    if (prefs.filter === 'resolved' && t.status !== 'Resolved') return false;
    if (!q) return true;
    return t.name?.toLowerCase().includes(q) || t.preview?.toLowerCase().includes(q);
  });
  const filteredProviders = providers.filter((p) => {
    if (!p.userId) return false;
    if (!q) return true;
    return (
      p.name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.location?.toLowerCase().includes(q)
    );
  });

  return (
    <div className={`chat-layout ${fullScreen ? 'chat-layout-full' : ''}`}>
      <aside className="chat-threads">
        <div className="chat-threads-head">
          <span className="ws-eyebrow">{newChatOpen ? 'NEW CHAT' : 'CHATS'}</span>
          <div className="chat-threads-head-actions">
            {onToggleNewChat && (
              <button
                type="button"
                className={`chat-new-btn ${newChatOpen ? 'open' : ''}`}
                onClick={onToggleNewChat}
                aria-label={newChatOpen ? 'Close' : 'Message a professional'}
                title={newChatOpen ? 'Close' : 'Message a professional'}
              >
                {newChatOpen ? <X size={17} /> : <MessageSquarePlus size={17} />}
              </button>
            )}
            <div className="chat-menu-wrap" ref={menuRef}>
              <button
                type="button"
                className="chat-more-btn"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="Message settings"
                title="Message settings"
              >
                <MoreVertical size={17} />
              </button>
              {menuOpen && (
                <div className="chat-menu-popover">
                  {onMarkAllRead && (
                    <button
                      type="button"
                      className="chat-menu-item"
                      onClick={() => {
                        onMarkAllRead();
                        setMenuOpen(false);
                      }}
                    >
                      <span>Mark all as read</span>
                      <CheckCheck size={15} />
                    </button>
                  )}
                  <div className="chat-menu-divider" />
                  <div className="chat-menu-section">Filter chats</div>
                  <div className="chat-menu-pills">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'unread', label: 'Unread' },
                      { id: 'open', label: 'Open' },
                      { id: 'resolved', label: 'Resolved' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`chat-menu-pill ${prefs.filter === opt.id ? 'active' : ''}`}
                        onClick={() => updatePref({ filter: opt.id })}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div className="chat-menu-divider" />
                  <button
                    type="button"
                    className="chat-menu-item"
                    onClick={() => updatePref({ enterToSend: !prefs.enterToSend })}
                  >
                    <span>Enter key to send</span>
                    <strong>{prefs.enterToSend ? 'On' : 'Off'}</strong>
                  </button>
                  <button
                    type="button"
                    className="chat-menu-item"
                    onClick={() => updatePref({ soundAlerts: !prefs.soundAlerts })}
                  >
                    <span>Notification sound</span>
                    {prefs.soundAlerts ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  </button>
                  <button
                    type="button"
                    className="chat-menu-item"
                    onClick={() => updatePref({ showResolved: !prefs.showResolved })}
                  >
                    <span>Show resolved chats</span>
                    <strong>{prefs.showResolved ? 'On' : 'Off'}</strong>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        {(fullScreen || onToggleNewChat) && (
          <div className="chat-search-wrap">
            <div className="chat-search-input">
              <Search size={14} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={newChatOpen ? 'Search professionals by name or skill…' : 'Search chats'}
              />
            </div>
          </div>
        )}
        <div className="chat-threads-list">
          {newChatOpen ? (
            filteredProviders.length ? (
              filteredProviders.map((pro) => (
                <button
                  key={pro.id}
                  type="button"
                  className="chat-thread"
                  disabled={startingId === pro.id}
                  onClick={() => handleStartProvider(pro.id)}
                >
                  <span className="chat-avatar"><UserRound size={17} /></span>
                  <span className="chat-thread-copy">
                    <strong>{pro.name}</strong>
                    <small>{pro.category} · {pro.location}</small>
                    <em>{startingId === pro.id ? 'Opening chat…' : 'Tap to message'}</em>
                  </span>
                </button>
              ))
            ) : (
              <div className="chat-threads-empty">No matching professionals found.</div>
            )
          ) : (
            <>
              {filteredThreads.map((thread) => (
                <button
                  key={thread.id}
                  type="button"
                  className={`chat-thread ${thread.id === activeId ? 'active' : ''}`}
                  onClick={() => { setActiveId(thread.id); setMessages([]); setError(''); }}
                >
                  <span className={`chat-avatar ${thread.kind === 'support' ? 'support' : ''}`}>
                    {thread.kind === 'support' ? <LifeBuoy size={17} /> : <UserRound size={17} />}
                  </span>
                  <span className="chat-thread-copy">
                    <strong>{thread.name}</strong>
                    <small>{thread.preview}</small>
                    <em>{thread.updatedAt}</em>
                  </span>
                  {unreadSet.has(thread.id) && <span className="chat-unread-dot" aria-label="Unread" />}
                </button>
              ))}
              {!filteredThreads.length && (
                <div className="chat-threads-empty">
                  {q ? 'No matching chats.' : 'No conversations yet. Click the new chat icon above to message a professional.'}
                </div>
              )}
            </>
          )}
        </div>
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
              {messages.map((message) => {
                const meta = message.metadata;
                const isImage = message.attachmentType?.startsWith('image/');
                return (
                  <div key={message.id} className={`chat-message ${message.senderId === user?.id ? 'mine' : 'theirs'}`}>
                    <div className="chat-bubble">
                      {message.body && <p style={{ margin: 0 }}>{message.body}</p>}
                      {message.attachmentUrl && (
                        <div style={{ marginTop: message.body ? 8 : 0 }}>
                          {isImage ? (
                            <a href={apiUrl(message.attachmentUrl)} target="_blank" rel="noreferrer">
                              <img
                                src={apiUrl(message.attachmentUrl)}
                                alt={message.attachmentName || 'Attachment'}
                                style={{ maxWidth: 240, maxHeight: 180, borderRadius: 8, display: 'block' }}
                              />
                            </a>
                          ) : (
                            <a
                              href={apiUrl(message.attachmentUrl)}
                              target="_blank"
                              rel="noreferrer"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'underline', color: 'inherit' }}
                            >
                              <FileText size={15} /> {message.attachmentName || 'Download attachment'}
                            </a>
                          )}
                        </div>
                      )}
                      {meta && (
                        <div
                          style={{
                            marginTop: message.body || message.attachmentUrl ? 8 : 0,
                            padding: '8px 10px',
                            borderRadius: 8,
                            background: 'rgba(0,0,0,0.06)',
                            fontSize: 13,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                            {meta.type === 'location' && <MapPin size={14} />}
                            {(meta.type === 'booking' || meta.type === 'job') && <Briefcase size={14} />}
                            {meta.type === 'review_request' && <Star size={14} />}
                            <span>{meta.title || 'Shared details'}</span>
                          </div>
                          {meta.summary && <div style={{ marginTop: 2, opacity: 0.9 }}>{meta.summary}</div>}
                          {meta.area && <div style={{ marginTop: 2, opacity: 0.85 }}>{meta.area}</div>}
                          {meta.type === 'review_request' && meta.refId && user?.role === 'customer' && (
                            <div style={{ marginTop: 6 }}>
                              <Link
                                className="ws-btn ws-btn-primary"
                                style={{ padding: '4px 10px', fontSize: 12 }}
                                to={`/dashboard?tab=bookings&review=${meta.refId}`}
                              >
                                Leave a review
                              </Link>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <span className="chat-meta">{message.sender} · {new Date(message.createdAt).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                );
              })}
              {!loading && !messages.length ? <div className="chat-empty-thread">No messages yet. Send a message below to start this conversation.</div> : null}
            </div>
            {error && <div className="chat-error">{error}</div>}
            {(attachment || sharedDetail) && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '6px 12px', borderTop: '1px solid var(--border, #e5e7eb)', fontSize: 13 }}>
                {attachment && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f3f4f6', padding: '4px 8px', borderRadius: 6 }}>
                    <Paperclip size={13} /> {attachment.name}
                    <button type="button" onClick={() => { setAttachment(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} aria-label="Remove attachment" style={{ background: 'none', border: 0, cursor: 'pointer', padding: 0 }}><X size={13} /></button>
                  </span>
                )}
                {sharedDetail && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f3f4f6', padding: '4px 8px', borderRadius: 6 }}>
                    {sharedDetail.type === 'location' ? <MapPin size={13} /> : <Briefcase size={13} />}
                    {sharedDetail.title}: {sharedDetail.area || sharedDetail.summary}
                    <button type="button" onClick={() => setSharedDetail(null)} aria-label="Remove shared detail" style={{ background: 'none', border: 0, cursor: 'pointer', padding: 0 }}><X size={13} /></button>
                  </span>
                )}
              </div>
            )}
            {shareOpen && (
              <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border, #e5e7eb)', background: '#f9fafb', display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <input
                    value={locationDraft}
                    onChange={(e) => setLocationDraft(e.target.value)}
                    placeholder="Service location or area (e.g. Wuse 2, Abuja)"
                    style={{ flex: 1, padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db' }}
                  />
                  <button type="button" className="ws-btn ws-btn-outline" onClick={attachLocation}>
                    <MapPin size={14} /> Share location
                  </button>
                </div>
                {bookings.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, opacity: 0.75 }}>Share booking:</span>
                    {bookings.slice(0, 4).map((b) => (
                      <button key={b.id} type="button" className="ws-btn ws-btn-outline" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => attachBooking(b)}>
                        <Briefcase size={12} /> {b.service} ({b.status})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <form className="chat-composer" onSubmit={send}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                style={{ display: 'none' }}
                onChange={(e) => setAttachment(e.target.files?.[0] || null)}
              />
              <button
                type="button"
                className="ws-btn ws-btn-outline"
                onClick={() => fileInputRef.current?.click()}
                title="Attach photo or PDF"
                aria-label="Attach photo or PDF"
              >
                <Paperclip size={16} />
              </button>
              <button
                type="button"
                className="ws-btn ws-btn-outline"
                onClick={() => setShareOpen((v) => !v)}
                title="Share location or booking"
                aria-label="Share location or booking"
              >
                <MapPin size={16} />
              </button>
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (prefs.enterToSend && event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    send();
                  }
                }}
                placeholder="Write a message…"
                rows={2}
                maxLength={2000}
              />
              <button className="ws-btn ws-btn-primary" type="submit" disabled={sending || (!draft.trim() && !attachment && !sharedDetail)}>
                {sending ? 'Sending…' : 'Send'} <Send size={15} />
              </button>
            </form>
          </>
        ) : (
          <div className="chat-window-empty">
            <span><MessageSquareText size={26} /></span>
            <h2>Your direct messages live here</h2>
            <p>Search for a verified professional above or open a chat from any professional’s profile or booking.</p>
          </div>
        )}
      </section>
    </div>
  );
}
