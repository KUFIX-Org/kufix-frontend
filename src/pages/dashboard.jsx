import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
  HandCoins,
  LifeBuoy,
  MessageSquareText,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wallet as WalletIcon,
  Wrench,
} from 'lucide-react';
import DashboardShell, { normalizeWorkspaceTab } from '../components/dashboard-shell.jsx';
import SessionRecovery from '../components/session-recovery.jsx';
import ActionForm from '../components/action-form.jsx';
import ChatPanel from '../components/chat-panel.jsx';
import PostEngagement from '../components/post-engagement.jsx';
import RatingStars from '../components/rating-stars.jsx';
import { useAuth } from '../lib/auth.jsx';
import { useApi } from '../lib/use-api.js';
import { api, documentUrl } from '../lib/api.js';

const formatNaira = (value) => `₦${Number(value || 0).toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
const dateText = (value) => {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
};
const badgeClass = (status) => `ws-badge ${String(status || '').toLowerCase().replace(/[^a-z]+/g, '-')}`;

function Status({ value }) {
  return <span className={badgeClass(value)}><span />{value}</span>;
}

function Empty({ title, text, to, action }) {
  return (
    <div className="ws-empty">
      <span><ClipboardList size={23} /></span>
      <strong>{title}</strong>
      <p>{text}</p>
      {to && <Link to={to} className="ws-btn ws-btn-outline">{action || 'Get started'} <ArrowRight size={15} /></Link>}
    </div>
  );
}

function Heading({ eyebrow, title, text, to, action }) {
  return (
    <div className="ws-page-heading">
      <div><span className="ws-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{text}</p></div>
      {to && <Link to={to} className="ws-btn ws-btn-primary">{action} <ArrowUpRight size={16} /></Link>}
    </div>
  );
}

function CardHeading({ title, subtitle, to, link }) {
  return (
    <div className="ws-card-heading">
      <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      {to && <Link to={to} className="ws-text-link">{link || 'View all'} <ArrowRight size={15} /></Link>}
    </div>
  );
}

function threadName(thread, providers = [], users = []) {
  if (thread.kind === 'support') return 'KUFIX Customer Care';
  const provider = providers.find((item) => item.id === thread.providerId);
  if (thread.createdBy === thread.customerId) return provider?.name || 'Professional';
  const customer = users.find((item) => item.id === thread.customerId);
  return customer?.name || 'Customer';
}

export default function DashboardPage() {
  const { user, loading: authLoading, refresh } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const role = user?.role || 'customer';
  const tab = normalizeWorkspaceTab(role, searchParams.get('tab') || 'overview');
  const selectedThreadId = searchParams.get('thread') || '';
  const selectedBookingId = searchParams.get('booking') || '';
  const reviewBookingId = searchParams.get('review') || '';
  const [showFindPro, setShowFindPro] = useState(false);
  const [readVersion, setReadVersion] = useState(0);
  const success = searchParams.get('success') || '';
  const error = searchParams.get('error') || '';

  const active = Boolean(user);
  const isProvider = role === 'provider';
  const isAdmin = role === 'admin';
  const isCustomer = role === 'customer';

  const dashboard = useApi('/api/dashboard', { immediate: active, deps: [user?.id] });
  const community = useApi('/api/community', { immediate: active, deps: [user?.id] });
  const wallet = useApi('/api/wallet', { immediate: active, deps: [user?.id] });
  const transactions = useApi('/api/wallet/transactions', { immediate: active, deps: [user?.id] });
  const escrows = useApi('/api/wallet/escrows', { immediate: active, deps: [user?.id] });
  const banks = useApi('/api/banks', { immediate: active });
  const documentTypes = useApi('/api/verification/document-types', { immediate: isProvider || isAdmin });
  const documents = useApi('/api/verification/documents', { immediate: isProvider, deps: [user?.id] });
  const pendingDocuments = useApi('/api/verification/documents/pending', { immediate: isAdmin, deps: [user?.id] });
  const withdrawals = useApi('/api/admin/withdrawals', { immediate: isAdmin, deps: [user?.id] });

  if (authLoading) {
    return (
      <main className="ws-recovery">
        <div className="ws-recovery-card">
          <span className="ws-recovery-spinner" />
          <h1>Opening your dashboard…</h1>
          <p>Checking your secure session.</p>
        </div>
      </main>
    );
  }

  if (!user) return <SessionRecovery />;

  const data = dashboard.data || {};
  const communityData = community.data || {};
  const providers = data.providers || communityData.providers || [];
  const categories = data.categories || [];
  const bookings = data.bookings || [];
  const requests = data.requests || [];
  const quotes = data.quotes || [];
  const reviews = data.reviews || [];
  const support = data.support || [];
  const users = data.users || communityData.users || [];
  const customerNames = data.customerNames || communityData.users || [];
  const jobs = communityData.jobs || [];
  const offers = communityData.offers || [];
  const work = communityData.work || [];
  const threads = communityData.threads || [];
  const messages = communityData.messages || [];
  const provider = data.provider || communityData.provider || null;
  const visibleReviews = reviews.filter((review) => !review.hidden);
  const activeBookings = bookings.filter((booking) => ['Accepted', 'In Progress', 'Rescheduled'].includes(booking.status)).length;
  const pendingBookings = bookings.filter((booking) => booking.status === 'Pending').length;
  const completedBookings = bookings.filter((booking) => booking.status === 'Completed').length;
  const average = visibleReviews.length
    ? (visibleReviews.reduce((sum, review) => sum + Number(review.rating), 0) / visibleReviews.length).toFixed(1)
    : '—';
  const firstName = user.name.split(' ')[0];

  const providerName = (id) => providers.find((item) => item.id === id)?.name || 'Professional';
  const customerName = (id) => customerNames.find((item) => item.id === id)?.name || 'Customer';
  const threadSummaries = threads.map((thread) => {
    const own = messages.filter((message) => message.threadId === thread.id);
    const last = own[own.length - 1];
    return {
      id: thread.id,
      name: threadName(thread, providers, users),
      subject: thread.subject || thread.kind,
      kind: thread.kind,
      preview: last?.body || 'No messages yet',
      updatedAt: dateText(thread.updatedAt),
      status: thread.status,
    };
  });

  function reloadAll() {
    dashboard.reload();
    community.reload();
    wallet.reload();
    transactions.reload();
    escrows.reload();
    if (isProvider) documents.reload();
    if (isAdmin) {
      pendingDocuments.reload();
      withdrawals.reload();
    }
  }

  function go(tabName, extra = {}) {
    setSearchParams({ tab: tabName, ...extra });
  }

  const stats = [
    { label: 'Total bookings', value: bookings.length, detail: `${activeBookings} active`, icon: CalendarDays, color: 'blue' },
    { label: 'Pending requests', value: pendingBookings, detail: `${requests.length} quote requests`, icon: ClipboardList, color: 'amber' },
    { label: 'Completed', value: completedBookings, detail: `${visibleReviews.length} reviews`, icon: CheckCircle2, color: 'green' },
    { label: 'Wallet balance', value: formatNaira(wallet.data?.balance || 0), detail: `${transactions.data?.transactions?.length || 0} transactions`, icon: WalletIcon, color: 'violet' },
  ];

  function renderOverview() {
    return (
      <>
        <Heading
          eyebrow={`${role.toUpperCase()} WORKSPACE`}
          title={`Welcome back, ${firstName}.`}
          text={role === 'customer' ? 'Track your requests, quotes and conversations in one place.' : role === 'provider' ? 'Review new work, manage jobs and keep your profile current.' : 'Oversee the marketplace, verification and payments.'}
          to={role === 'customer' ? '/professionals' : role === 'provider' ? (provider ? `/professionals/${provider.id}` : '/dashboard?tab=settings') : '/dashboard?tab=users'}
          action={role === 'customer' ? 'Find a professional' : role === 'provider' ? (provider ? 'View my profile' : 'Complete your profile') : 'Manage users'}
        />
        <div className="ws-stats">
          {stats.map((stat) => (
            <div className="ws-stat" key={stat.label}>
              <div className={`ws-stat-icon ${stat.color}`}><stat.icon size={20} /></div>
              <div className="ws-stat-copy"><span>{stat.label}</span><strong>{stat.value}</strong><small>{stat.detail}</small></div>
            </div>
          ))}
        </div>
        <div className="ws-overview-grid">
          <section className="ws-card">
            <CardHeading title="Recent bookings" subtitle="Keep an eye on your latest requests." to="/dashboard?tab=bookings" />
            {bookings.length ? (
              <div className="ws-list">
                {bookings.slice(0, 5).map((booking) => (
                  <div className="ws-list-row" key={booking.id}>
                    <span className="ws-row-icon"><Wrench size={18} /></span>
                    <div className="ws-row-main"><strong>{booking.service}</strong><small>{role === 'provider' ? customerName(booking.customerId) : providerName(booking.providerId)} · {booking.location}</small></div>
                    <div className="ws-row-end"><Status value={booking.status} /><small>{dateText(booking.createdAt)}</small></div>
                  </div>
                ))}
              </div>
            ) : <Empty title="No bookings yet" text="New requests will appear here as soon as they are created." to={role === 'customer' ? '/professionals' : undefined} action="Explore professionals" />}
          </section>
          <aside className="ws-overview-side">
            <section className="ws-card">
              <CardHeading title="Quick actions" subtitle="Pick up where you left off." />
              <div className="ws-quick-links">
                <Link to={role === 'customer' ? '/request-quote' : '/dashboard?tab=quotes'}><span><MessageSquareText size={18} /></span><div><strong>{role === 'customer' ? 'Request a quote' : 'View quote requests'}</strong><small>{role === 'customer' ? 'Compare before you book' : 'See quotation activity'}</small></div><ArrowUpRight size={16} /></Link>
                <Link to="/dashboard?tab=settings"><span><Users size={18} /></span><div><strong>Manage your profile</strong><small>Keep your details up to date</small></div><ArrowUpRight size={16} /></Link>
                <Link to="/dashboard?tab=support"><span><LifeBuoy size={18} /></span><div><strong>Get help</strong><small>Contact the KUFIX team</small></div><ArrowUpRight size={16} /></Link>
              </div>
            </section>
            <div className="ws-trust-card">
              <ShieldCheck size={24} />
              <div><strong>{role === 'provider' ? 'Your verification status' : 'Confidence at every step'}</strong><p>{role === 'provider' ? `${provider?.verification || 'Not verified'} · Checks are shown clearly on your profile.` : 'Clear profiles, booking updates and support when you need it.'}</p></div>
            </div>
          </aside>
        </div>
      </>
    );
  }

  function renderPosts() {
    const myJobs = jobs.filter((job) => job.customerId === user.id);
    const openJobs = jobs.filter((job) => job.status === 'Open');
    const myWork = work.filter((post) => provider && post.providerId === provider.id);

    return (
      <>
        <Heading
          eyebrow={role === 'customer' ? 'POST WHAT YOU NEED' : role === 'provider' ? 'FIND WORK · SHOW YOUR WORK' : 'JOB BOARD'}
          title={role === 'customer' ? 'Requests & offers.' : role === 'provider' ? 'Jobs & completed work.' : 'Job board management.'}
          text={role === 'customer' ? 'Post the job you need done and receive offers from relevant professionals.' : role === 'provider' ? 'Offer to help on open requests, then publish the jobs you have completed.' : 'Review customer requests, offers and provider job-done posts.'}
          to="/jobs"
          action="View public job board"
        />
        {isCustomer && (
          <section className="ws-card">
            <CardHeading title="Post a job request" subtitle="Customers can describe work and receive offers." />
            <ActionForm endpoint="/api/jobs" className="ws-form-grid" buttonText="Post request" onSuccess={reloadAll}>
              <label>Title<input name="title" maxLength={160} required /></label>
              <label>Category
                <select name="category" required defaultValue="">
                  <option value="" disabled>Choose a category</option>
                  {categories.filter((category) => category.isActive).map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
                </select>
              </label>
              <label>Location<input name="location" required /></label>
              <label>Budget guide<input name="budget" placeholder="e.g. ₦50,000" /></label>
              <label>Urgency
                <select name="urgency" defaultValue="Flexible"><option>Flexible</option><option>This week</option><option>Urgent</option></select>
              </label>
              <label className="ws-span-2">Description<textarea name="description" maxLength={4000} required /></label>
            </ActionForm>
          </section>
        )}
        {isCustomer && (
          <section className="ws-card">
            <CardHeading title="My requests" subtitle={`${myJobs.length} posted`} />
            {myJobs.length ? <div className="ws-records">{myJobs.map((job) => {
              const jobOffers = offers.filter((offer) => offer.jobId === job.id);
              return (
                <article className="ws-record" key={job.id}>
                  <div className="ws-record-top"><div className="ws-record-title"><span className="ws-row-icon"><ClipboardList size={18} /></span><div><h3>{job.title}</h3><p>{job.category} · {job.location} · {job.urgency} · {dateText(job.createdAt)}</p></div></div><Status value={job.status} /></div>
                  <p className="ws-record-description">{job.description}</p>
                  {job.status === 'Open' && <ActionForm endpoint={`/api/jobs/${job.id}/close`} method="PATCH" className="ws-record-actions" buttonText="Close request" onSuccess={reloadAll} />}
                  {jobOffers.length ? (
                    <div className="ws-records">
                      {jobOffers.map((offer) => (
                        <div className="ws-quote-response" key={offer.id}>
                          <div><strong>{providerName(offer.providerId)} · ₦{Number(offer.price).toLocaleString('en-NG')}</strong><p>{offer.message}</p></div>
                          <Status value={offer.status} />
                          <div className="ws-record-actions">
                            <ActionForm
                              endpoint={`/api/chat/providers/${offer.providerId}`}
                              buttonText="Message professional"
                              onSuccess={(result) => {
                                community.reload();
                                go('messages', result?.threadId ? { thread: result.threadId } : {});
                              }}
                            />
                            {job.status === 'Open' && offer.status === 'Submitted' && <ActionForm endpoint={`/api/job-offers/${offer.id}/accept`} buttonText="Accept offer" onSuccess={reloadAll} />}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : <p className="ws-small-note">No offers yet.</p>}
                  <PostEngagement postType="job" postId={job.id} referrer="/dashboard?tab=posts" />
                </article>
              );
            })}</div> : <Empty title="No requests yet" text="Post your first job request to start receiving offers." />}
          </section>
        )}
        {isProvider && (
          <section className="ws-card">
            <CardHeading title={provider ? `Open ${provider.category} requests` : 'Open requests'} subtitle="Offer to help and the customer can accept your quote." to="/jobs" />
            {openJobs.length ? <div className="ws-records">{openJobs.map((job) => {
              const sent = offers.find((offer) => offer.jobId === job.id && offer.providerId === provider?.id);
              const match = provider && job.category === provider.category;
              return (
                <article className="ws-record" key={job.id}>
                  <div className="ws-record-top"><div className="ws-record-title"><span className="ws-row-icon"><ClipboardList size={18} /></span><div><h3>{job.title}</h3><p>{job.category} · {job.location} · {job.urgency} · {dateText(job.createdAt)}</p></div></div><Status value={job.status} /></div>
                  <p className="ws-record-description">{job.description}</p>
                  {job.budget && <p className="ws-small-note">Customer budget guide: {job.budget}</p>}
                  {provider && (
                    <div className="ws-record-actions">
                      <ActionForm
                        endpoint={`/api/chat/job-posts/${job.id}`}
                        buttonText="Message customer"
                        onSuccess={(result) => {
                          community.reload();
                          go('messages', result?.threadId ? { thread: result.threadId } : {});
                        }}
                      />
                    </div>
                  )}
                  {sent ? (
                    <div className="ws-quote-response"><div><strong>Your offer · ₦{Number(sent.price).toLocaleString('en-NG')}</strong><p>{sent.message}</p></div><Status value={sent.status} /></div>
                  ) : match ? (
                    <details className="ws-inline-details">
                      <summary>Offer to help</summary>
                      <ActionForm endpoint={`/api/jobs/${job.id}/offers`} className="ws-form-grid" buttonText="Send offer" onSuccess={reloadAll}>
                        <label>Your price (₦)<input name="price" type="number" min="1" required /></label>
                        <label className="ws-span-2">Message to the customer<textarea name="message" placeholder="What is included and when can you start?" required /></label>
                      </ActionForm>
                    </details>
                  ) : <p className="ws-small-note">This request is outside your listed category.</p>}
                  <PostEngagement postType="job" postId={job.id} referrer="/dashboard?tab=posts" />
                </article>
              );
            })}</div> : <Empty title="No open requests yet" text="Customer requests matching your service category will appear here." />}
          </section>
        )}
        {isProvider && (() => {
          const completedList = bookings.filter((b) => b.status === 'Completed');
          const linkedBooking = completedList.find((b) => b.id === selectedBookingId);
          return (
            <section className="ws-card">
              <CardHeading title="Publish completed work" subtitle="Share a finished job with the community and link it to a completed booking." />
              <ActionForm
                key={linkedBooking?.id || 'work-post-form'}
                endpoint="/api/work-posts"
                className="ws-form-grid"
                buttonText="Publish post"
                multipart
                onSuccess={reloadAll}
              >
                {completedList.length > 0 && (
                  <label className="ws-span-2">
                    Link to completed booking (optional)
                    <select name="bookingId" defaultValue={linkedBooking?.id || ''}>
                      <option value="">Standalone portfolio post</option>
                      {completedList.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.service} · {customerName(b.customerId)} ({b.date})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label>Title<input name="title" maxLength={160} defaultValue={linkedBooking?.service || ''} required /></label>
                <label>Location<input name="location" defaultValue={linkedBooking?.location || ''} required /></label>
                <label>Completed on<input name="completedOn" type="date" defaultValue={linkedBooking?.date || ''} required /></label>
                <label>Photo (optional)<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
                <label className="ws-span-2">Description<textarea name="description" maxLength={3000} placeholder="Describe the work delivered and outcome…" required /></label>
              </ActionForm>
            </section>
          );
        })()}
        <section className="ws-card">
          <CardHeading title="Completed work" subtitle={`${work.length} published`} />
          {work.length ? <div className="ws-records">{work.map((post) => (
            <article className="ws-record" key={post.id}>
              <div className="ws-record-top"><div className="ws-record-title"><span className="ws-row-icon"><CheckCircle2 size={18} /></span><div><h3>{post.title}</h3><p>{post.category} · {post.location} · Completed {post.completedOn}</p></div></div><Status value={post.visible ? 'Published' : 'Hidden'} /></div>
              <p className="ws-record-description">{post.description}</p>
              {post.visible && (isAdmin || (isProvider && provider?.id === post.providerId)) && <ActionForm endpoint={`/api/work-posts/${post.id}/hide`} method="PATCH" className="ws-record-actions" buttonText="Hide post" onSuccess={reloadAll} />}
              <PostEngagement postType="work" postId={post.id} referrer="/dashboard?tab=posts" />
            </article>
          ))}</div> : <Empty title="No job-done posts yet" text="Providers can publish completed work here." />}
        </section>
      </>
    );
  }

  function renderBookings() {
    return (
      <>
        <Heading eyebrow="BOOKING MANAGEMENT" title="Bookings & escrow." text="Review requests, update progress and release payments safely." />
        <section className="ws-card">
          {bookings.length ? <div className="ws-records">{bookings.map((booking) => (
            <article className="ws-record" key={booking.id}>
              <div className="ws-record-top">
                <div className="ws-record-title"><span className="ws-row-icon"><CalendarDays size={18} /></span><div><h3>{booking.service}</h3><p>{role === 'provider' ? customerName(booking.customerId) : providerName(booking.providerId)} · {booking.location}</p></div></div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><Status value={booking.status} /><Status value={booking.paymentStatus} /></div>
              </div>
              <p className="ws-record-description">{booking.description}</p>
              <p className="ws-small-note">{dateText(booking.date)} at {booking.time} · {booking.price ? formatNaira(booking.price) : 'Price to be agreed'}</p>
              <div className="ws-record-actions">
                {isProvider && booking.status === 'Pending' && <ActionForm endpoint={`/api/bookings/${booking.id}/status`} method="PATCH" fields={{ status: 'Accepted', price: booking.price || '' }} buttonText="Accept" onSuccess={reloadAll} />}
                {isProvider && booking.status === 'Pending' && <ActionForm endpoint={`/api/bookings/${booking.id}/status`} method="PATCH" fields={{ status: 'Rejected' }} buttonText="Reject" onSuccess={reloadAll} />}
                {isProvider && booking.status === 'Accepted' && <ActionForm endpoint={`/api/bookings/${booking.id}/status`} method="PATCH" fields={{ status: 'In Progress' }} buttonText="Start work" onSuccess={reloadAll} />}
                {isProvider && booking.status === 'In Progress' && <ActionForm endpoint={`/api/bookings/${booking.id}/status`} method="PATCH" fields={{ status: 'Completed' }} buttonText="Mark complete" onSuccess={reloadAll} />}
                {isProvider && provider?.id === booking.providerId && (
                  <ActionForm
                    endpoint={`/api/chat/bookings/${booking.id}`}
                    buttonText="Message customer"
                    onSuccess={(result) => {
                      community.reload();
                      go('messages', result?.threadId ? { thread: result.threadId } : {});
                    }}
                  />
                )}
                {isProvider && booking.status === 'Completed' && (
                  <>
                    <Link className="ws-btn ws-btn-outline" to={`/dashboard?tab=posts&booking=${booking.id}`}>
                      Post finished job
                    </Link>
                    {!reviews.some((r) => r.bookingId === booking.id) && (
                      booking.reviewRequestedAt ? (
                        <span className="ws-small-note">Review requested</span>
                      ) : (
                        <ActionForm
                          endpoint={`/api/bookings/${booking.id}/request-review`}
                          buttonText="Request review"
                          onSuccess={(result) => {
                            reloadAll();
                            if (result?.threadId) go('messages', { thread: result.threadId });
                          }}
                        />
                      )
                    )}
                  </>
                )}
                {isCustomer && (
                  <ActionForm
                    endpoint={`/api/chat/providers/${booking.providerId}`}
                    buttonText="Message provider"
                    onSuccess={(result) => {
                      community.reload();
                      go('messages', result?.threadId ? { thread: result.threadId } : {});
                    }}
                  />
                )}
                {isCustomer && booking.paymentStatus === 'Unpaid' && Number(booking.price) >= 100 && <ActionForm endpoint={`/api/bookings/${booking.id}/pay-escrow`} buttonText="Hold payment" onSuccess={reloadAll} />}
                {isCustomer && booking.status === 'Completed' && booking.providerConfirmed && !booking.customerConfirmed && <ActionForm endpoint={`/api/bookings/${booking.id}/confirm`} buttonText="Confirm & release" onSuccess={reloadAll} />}
                {isCustomer && ['Pending', 'Accepted', 'Rescheduled', 'In Progress'].includes(booking.status) && <ActionForm endpoint={`/api/bookings/${booking.id}/dispute`} buttonText="Open dispute" onSuccess={reloadAll} />}
              </div>
              {isProvider && ['Pending', 'Accepted', 'Rescheduled'].includes(booking.status) && (
                <details className="ws-inline-details">
                  <summary>Reschedule</summary>
                  <ActionForm endpoint={`/api/bookings/${booking.id}/reschedule`} method="PATCH" className="ws-form-grid" buttonText="Suggest new time" onSuccess={reloadAll}>
                    <label>Date<input name="date" type="date" required /></label>
                    <label>Time<input name="time" type="time" required /></label>
                  </ActionForm>
                </details>
              )}
              {isCustomer && booking.status === 'Completed' && (
                <details className="ws-inline-details" open={reviewBookingId === booking.id}>
                  <summary>{reviews.some((r) => r.bookingId === booking.id) ? 'Reviewed' : 'Leave a review'}</summary>
                  <ActionForm endpoint={`/api/bookings/${booking.id}/reviews`} className="ws-form-grid" buttonText="Submit review" onSuccess={reloadAll}>
                    <label>Rating<select name="rating" defaultValue="5"><option value="5">5</option><option value="4">4</option><option value="3">3</option><option value="2">2</option><option value="1">1</option></select></label>
                    <label className="ws-span-2">Comment<textarea name="comment" required /></label>
                  </ActionForm>
                </details>
              )}
            </article>
          ))}</div> : <Empty title="No bookings yet" text="Requests and confirmed jobs will appear here." />}
        </section>
      </>
    );
  }

  function renderQuotes() {
    const providerQuotes = quotes.filter((quote) => !provider || quote.providerId === provider.id);
    return (
      <>
        <Heading eyebrow="QUOTATIONS" title="Quote requests." text={isCustomer ? 'Compare quotations and accept the one that fits.' : 'Submit pricing for open requests in your category.'} />
        <section className="ws-card">
          <CardHeading title="Requests" subtitle={`${requests.length} total`} />
          {requests.length ? <div className="ws-records">{requests.map((request) => {
            const requestQuotes = quotes.filter((quote) => quote.requestId === request.id && (!provider || quote.providerId === provider.id));
            return (
              <article className="ws-record" key={request.id}>
                <div className="ws-record-top"><div className="ws-record-title"><span className="ws-row-icon"><MessageSquareText size={18} /></span><div><h3>{request.category}</h3><p>{request.location} · {dateText(request.createdAt)}</p></div></div><Status value={request.status} /></div>
                <p className="ws-record-description">{request.description}</p>
                {isCustomer && request.status === 'Open' && <ActionForm endpoint={`/api/quote-requests/${request.id}`} method="DELETE" className="ws-record-actions" buttonText="Cancel request" onSuccess={reloadAll} />}
                {isProvider && provider?.category === request.category && request.status === 'Open' && (
                  <details className="ws-inline-details">
                    <summary>Submit a quotation</summary>
                    <ActionForm endpoint={`/api/quote-requests/${request.id}/quotes`} className="ws-form-grid" buttonText="Send quote" onSuccess={reloadAll}>
                      <label>Price (₦)<input name="price" type="number" min="1" required /></label>
                      <label>Duration<input name="duration" placeholder="e.g. 2 days" /></label>
                      <label className="ws-span-2">Details<textarea name="details" required /></label>
                    </ActionForm>
                  </details>
                )}
                {requestQuotes.map((quote) => (
                  <div className="ws-quote-response" key={quote.id}>
                    <div><strong>{providerName(quote.providerId)} · {formatNaira(quote.price)}</strong><p>{quote.details}</p><small>{quote.duration || 'No duration supplied'}</small></div>
                    <Status value={quote.status} />
                    {isCustomer && request.status === 'Open' && <ActionForm endpoint={`/api/quotes/${quote.id}/accept`} className="ws-record-actions" buttonText="Accept & hold payment" onSuccess={reloadAll} />}
                  </div>
                ))}
              </article>
            );
          })}</div> : <Empty title="No quote requests yet" text={isCustomer ? 'Request a quote to start comparing prices.' : 'Open quote requests will appear here.'} to={isCustomer ? '/request-quote' : undefined} action="Request a quote" />}
        </section>
        {isProvider && <section className="ws-card"><CardHeading title="My quotations" subtitle={`${providerQuotes.length} submitted`} />{providerQuotes.length ? <div className="ws-records">{providerQuotes.map((quote) => <div className="ws-quote-response" key={quote.id}><div><strong>{formatNaira(quote.price)}</strong><p>{quote.details}</p></div><Status value={quote.status} /></div>)}</div> : <Empty title="No quotations yet" text="Offer on a request to get started." />}</section>}
      </>
    );
  }

  function renderMessages() {
    const directThreads = threadSummaries.filter((thread) => thread.kind !== 'support');
    const realProviders = providers.filter((item) => Boolean(item.userId));

    async function startProviderDirectChat(providerId) {
      const result = await api(`/api/chat/providers/${providerId}`, { method: 'POST', body: {} });
      setShowFindPro(false);
      await community.reload();
      if (result?.threadId) go('messages', { thread: result.threadId });
      return result?.threadId;
    }

    return (
      <ChatPanel
        fullScreen
        threads={directThreads}
        initialThreadId={selectedThreadId}
        bookings={bookings}
        providers={realProviders}
        newChatOpen={showFindPro}
        onToggleNewChat={isCustomer ? () => setShowFindPro((open) => !open) : undefined}
        onStartProviderChat={isCustomer ? startProviderDirectChat : undefined}
        unreadThreadIds={unreadThreadIds}
        onThreadRead={markThreadRead}
        onMarkAllRead={markAllThreadsRead}
        onChanged={community.reload}
      />
    );
  }

  function renderWallet() {
    const txs = transactions.data?.transactions || [];
    const held = escrows.data?.escrows || [];
    return (
      <>
        <Heading eyebrow="WALLET & ESCROW" title="Your money, clearly tracked." text="Deposit funds, request withdrawals and monitor escrow-held payments." />
        <div className="ws-stats">
          <div className="ws-stat"><div className="ws-stat-icon green"><WalletIcon size={20} /></div><div className="ws-stat-copy"><span>Available balance</span><strong>{formatNaira(wallet.data?.balance || 0)}</strong><small>Updated just now</small></div></div>
          <div className="ws-stat"><div className="ws-stat-icon amber"><HandCoins size={20} /></div><div className="ws-stat-copy"><span>In escrow</span><strong>{held.length}</strong><small>Active protected payments</small></div></div>
        </div>
        <section className="ws-card">
          <CardHeading title="Add funds" subtitle="Paystack is used when configured; otherwise deposits are simulated locally." />
          <ActionForm endpoint="/api/wallet/deposit" className="ws-form-grid" buttonText="Deposit" onSuccess={(result) => {
            if (result?.authorizationUrl) window.location.href = result.authorizationUrl;
            else reloadAll();
          }}>
            <label>Amount (₦)<input name="amount" type="number" min="500" max="10000000" required /></label>
          </ActionForm>
        </section>
        <section className="ws-card">
          <CardHeading title="Request a withdrawal" subtitle="Minimum withdrawal is ₦1,000." />
          <ActionForm endpoint="/api/wallet/withdrawals" className="ws-form-grid" buttonText="Request withdrawal" onSuccess={reloadAll}>
            <label>Amount (₦)<input name="amount" type="number" min="1000" required /></label>
            <label>Bank
              <select name="bankName" required defaultValue="">
                <option value="" disabled>Choose a bank</option>
                {(banks.data?.banks || []).map((bank) => <option key={bank.code} value={bank.name}>{bank.name}</option>)}
              </select>
            </label>
            <label>Account number<input name="accountNumber" inputMode="numeric" required /></label>
          </ActionForm>
        </section>
        <section className="ws-card">
          <CardHeading title="Transactions" subtitle={`${txs.length} recent records`} />
          {txs.length ? <div className="ws-list">{txs.map((tx) => <div className="ws-list-row" key={tx.id}><span className="ws-row-icon"><HandCoins size={17} /></span><div className="ws-row-main"><strong>{tx.type.replace(/_/g, ' ')}</strong><small>{tx.note || '—'}</small></div><div className="ws-row-end"><Status value={tx.status} /><small>{formatNaira(tx.amount)} · {dateText(tx.createdAt)}</small></div></div>)}</div> : <Empty title="No transactions yet" text="Deposits and escrow movements will appear here." />}
        </section>
        <section className="ws-card">
          <CardHeading title="Escrow holdings" subtitle="Payments held until work is confirmed." />
          {held.length ? <div className="ws-list">{held.map((item) => <div className="ws-list-row" key={item.id}><span className="ws-row-icon"><ShieldCheck size={17} /></span><div className="ws-row-main"><strong>{item.service}</strong><small>{customerName(item.customerId)} → {providerName(item.providerId)}</small></div><div className="ws-row-end"><Status value={item.paymentStatus} /><small>{formatNaira(item.price)}</small></div></div>)}</div> : <Empty title="No active escrow" text="Held payments will appear here." />}
        </section>
        {isAdmin && (
          <section className="ws-card">
            <CardHeading title="Pending withdrawals" subtitle="Review and approve payouts." />
            {(withdrawals.data?.withdrawals || []).length ? <div className="ws-list">{withdrawals.data.withdrawals.map(({ transaction, user: owner }) => (
              <div className="ws-list-row" key={transaction.id}>
                <span className="ws-row-icon"><HandCoins size={17} /></span>
                <div className="ws-row-main"><strong>{owner?.name || 'User'}</strong><small>{owner?.email} · {transaction.note || 'Bank withdrawal'}</small></div>
                <div className="ws-record-actions">
                  <ActionForm endpoint={`/api/admin/withdrawals/${transaction.id}/approve`} buttonText="Approve" onSuccess={reloadAll} />
                  <ActionForm endpoint={`/api/admin/withdrawals/${transaction.id}/reject`} buttonText="Reject" onSuccess={reloadAll} />
                </div>
              </div>
            ))}</div> : <Empty title="No pending withdrawals" text="New withdrawal requests will appear here." />}
          </section>
        )}
      </>
    );
  }

  function renderReviews() {
    const list = isAdmin ? reviews : visibleReviews;
    return (
      <>
        <Heading eyebrow="FEEDBACK" title="Reviews." text={`Average rating: ${average} across ${visibleReviews.length} visible review${visibleReviews.length === 1 ? '' : 's'}.`} />
        <section className="ws-card">
          {list.length ? <div className="ws-records">{list.map((review) => (
            <article className="ws-record" key={review.id}>
              <div className="ws-record-top"><div className="ws-record-title"><span className="ws-row-icon"><Star size={18} /></span><div><h3>{providerName(review.providerId)}</h3><p><RatingStars rating={review.rating} size={13} /> · {dateText(review.createdAt)}</p></div></div><Status value={review.hidden ? 'Hidden' : 'Visible'} /></div>
              <p className="ws-record-description">{review.comment}</p>
              {isAdmin && <ActionForm endpoint={`/api/admin/reviews/${review.id}/hide`} method="PATCH" fields={{ hidden: review.hidden ? 'false' : 'true' }} buttonText={review.hidden ? 'Restore' : 'Hide'} onSuccess={reloadAll} />}
            </article>
          ))}</div> : <Empty title="No reviews yet" text="Reviews appear after completed bookings." />}
        </section>
      </>
    );
  }

  function renderNotifications() {
    return (
      <>
        <Heading eyebrow="NOTIFICATIONS" title="Support & updates." text="Track support requests and marketplace notices." />
        <section className="ws-card">
          {support.length ? <div className="ws-list">{support.map((item) => <div className="ws-list-row" key={item.id}><span className="ws-row-icon"><LifeBuoy size={17} /></span><div className="ws-row-main"><strong>{item.subject}</strong><small>{item.message}</small></div><div className="ws-row-end"><Status value={item.status} /><small>{dateText(item.createdAt)}</small></div></div>)}</div> : <Empty title="No support requests" text="Messages sent to KUFIX support will appear here." to="/dashboard?tab=support" action="Contact support" />}
        </section>
      </>
    );
  }

  function renderSettings() {
    return (
      <>
        <Heading eyebrow="ACCOUNT" title="Profile & settings." text="Keep your account details and professional profile up to date." />
        <section className="ws-card">
          <CardHeading title="Profile details" subtitle="Your public profile uses these details." />
          <ActionForm endpoint="/api/profile" method="PATCH" multipart className="ws-form-grid" buttonText="Save profile" onSuccess={async () => { await refresh(); reloadAll(); }}>
            <label>Full name<input name="name" defaultValue={user.name} required /></label>
            <label>Email<input name="email" type="email" defaultValue={user.email} required /></label>
            <label>Phone<input name="phone" defaultValue={user.phone || ''} required /></label>
            <label>Location<input name="location" defaultValue={user.location || ''} required /></label>
            {isProvider && (
              <>
                <label>Service category
                  <select name="category" defaultValue={provider?.category || ''} required>
                    <option value="" disabled>Choose a category</option>
                    {categories.filter((category) => category.isActive).map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
                  </select>
                </label>
                <label>Area served<input name="area" defaultValue={provider?.area || ''} /></label>
                <label>Experience<input name="experience" defaultValue={provider?.experience || ''} /></label>
                <label className="ws-span-2">Bio<textarea name="bio" defaultValue={provider?.bio || ''} /></label>
                <label className="ws-span-2">Additional services
                  <div className="service-categories-list">
                    {categories.filter((category) => category.isActive).map((category) => (
                      <label key={category.id} className="service-category-option"><input type="checkbox" name="servicesOffered" value={category.name} defaultChecked={String(provider?.servicesOffered || '').split(',').map((item) => item.trim()).includes(category.name)} /><span>{category.name}</span></label>
                    ))}
                  </div>
                </label>
                <label>Available<input name="available" type="checkbox" defaultChecked={provider?.available ?? true} /></label>
                <label>Avatar<input name="avatarFile" type="file" accept="image/jpeg,image/png,image/webp" /></label>
              </>
            )}
          </ActionForm>
        </section>
        <section className="ws-card">
          <CardHeading title="Change password" subtitle="Use at least 8 characters." />
          <ActionForm endpoint="/api/profile/password" className="ws-form-grid" buttonText="Change password">
            <label>Current password<input name="currentPassword" type="password" required /></label>
            <label>New password<input name="newPassword" type="password" minLength={8} required /></label>
            <label>Confirm new password<input name="confirmPassword" type="password" minLength={8} required /></label>
          </ActionForm>
        </section>
      </>
    );
  }

  function renderSupport() {
    const supportThreads = threadSummaries.filter((thread) => thread.kind === 'support');
    return (
      <>
        <Heading eyebrow="HELP & SUPPORT" title="How can we help?" text="Send a ticket or chat with KUFIX customer care." />
        <section className="ws-card">
          <CardHeading title="Send a support ticket" subtitle="Our team reviews every request." />
          <ActionForm endpoint="/api/support" className="ws-form-grid" buttonText="Send ticket">
            <label>Subject<input name="subject" required /></label>
            <label className="ws-span-2">Message<textarea name="message" required /></label>
          </ActionForm>
        </section>
        <section className="ws-card">
          <CardHeading title="Live customer care" subtitle="Start or continue a support conversation." />
          <ActionForm
            endpoint="/api/chat/support"
            className="ws-form-grid"
            buttonText="Message customer care"
            onSuccess={(result) => {
              community.reload();
              go('support', result?.threadId ? { thread: result.threadId } : {});
            }}
          >
            <label>Subject<input name="subject" defaultValue="Customer care enquiry" required /></label>
            <label className="ws-span-2">Message<textarea name="message" placeholder="How can we help?" required /></label>
          </ActionForm>
        </section>
        {supportThreads.length > 0 && (
          <section className="ws-card">
            <ChatPanel
              threads={supportThreads}
              initialThreadId={selectedThreadId}
              onChanged={community.reload}
            />
          </section>
        )}
      </>
    );
  }

  function renderUsers() {
    return (
      <>
        <Heading eyebrow="ADMINISTRATION" title="Users & providers." text="Manage account access and verification labels." />
        <section className="ws-card">
          <CardHeading title="Accounts" subtitle={`${users.length} registered`} />
          {users.length ? <div className="ws-list">{users.map((item) => (
            <div className="ws-list-row" key={item.id}>
              <span className="ws-row-icon"><Users size={17} /></span>
              <div className="ws-row-main"><strong>{item.name}</strong><small>{item.email} · {item.role}</small></div>
              <div className="ws-row-end"><Status value={item.isSuspended ? 'Suspended' : 'Active'} /><small>{dateText(item.createdAt)}</small></div>
              {item.id !== user.id && <ActionForm endpoint={`/api/admin/users/${item.id}/status`} method="PATCH" fields={{ suspend: item.isSuspended ? 'false' : 'true' }} buttonText={item.isSuspended ? 'Reactivate' : 'Suspend'} onSuccess={reloadAll} />}
            </div>
          ))}</div> : <Empty title="No users yet" text="Registered accounts will appear here." />}
        </section>
        <section className="ws-card">
          <CardHeading title="Provider verification labels" subtitle={`${providers.length} provider profiles`} />
          {providers.length ? <div className="ws-list">{providers.map((item) => (
            <div className="ws-list-row" key={item.id}>
              <span className="ws-row-icon"><BadgeCheck size={17} /></span>
              <div className="ws-row-main"><strong>{item.name}</strong><small>{item.category}</small></div>
              <div className="ws-row-end"><Status value={item.verification} /></div>
              <ActionForm endpoint={`/api/admin/providers/${item.id}/verification`} method="PATCH" className="ws-inline-form" buttonText="Set label" fields={{ confirmed: 'true' }} onSuccess={reloadAll}>
                <select name="verification" defaultValue={item.verification}>
                  <option>Not verified</option><option>Phone verified</option><option>Identity checked</option><option>Business/profile reviewed</option><option>Professional credentials checked</option>
                </select>
              </ActionForm>
            </div>
          ))}</div> : <Empty title="No provider profiles" text="Provider profiles will appear here." />}
        </section>
      </>
    );
  }

  function renderVerification() {
    const docs = documents.data?.documents || [];
    const pending = pendingDocuments.data?.documents || [];
    const types = documentTypes.data?.documentTypes || [];
    return (
      <>
        <Heading eyebrow="VERIFICATION" title="Identity & credentials." text={isAdmin ? 'Review documents submitted by providers.' : 'Upload documents to earn higher trust labels.'} />
        {isProvider && (
          <section className="ws-card">
            <CardHeading title="Upload a document" subtitle="JPEG, PNG, WebP, HEIC or PDF up to 5 MB." />
            <ActionForm endpoint="/api/verification/documents" multipart className="ws-form-grid" buttonText="Upload document" onSuccess={reloadAll}>
              <label>Document type
                <select name="documentType" required defaultValue="">
                  <option value="" disabled>Choose a document</option>
                  {types.map((type) => <option key={type.type} value={type.type}>{type.label}</option>)}
                </select>
              </label>
              <label>File<input name="document" type="file" accept="image/jpeg,image/png,image/webp,image/heic,application/pdf,.jpg,.jpeg,.png,.webp,.heic,.pdf" required /></label>
            </ActionForm>
          </section>
        )}
        {isProvider && (
          <section className="ws-card">
            <CardHeading title="My documents" subtitle={`${docs.length} submitted`} />
            {docs.length ? <div className="ws-list">{docs.map((doc) => <div className="ws-list-row" key={doc.id}><span className="ws-row-icon"><FileText size={17} /></span><div className="ws-row-main"><strong>{doc.documentType}</strong><small>{doc.fileName} · {dateText(doc.createdAt)}</small></div><div className="ws-row-end"><Status value={doc.status} /></div></div>)}</div> : <Empty title="No documents yet" text="Upload a document to begin verification." />}
          </section>
        )}
        {isAdmin && (
          <section className="ws-card">
            <CardHeading title="Documents awaiting review" subtitle={`${pending.length} pending`} />
            {pending.length ? <div className="ws-records">{pending.map((doc) => (
              <article className="ws-record" key={doc.id}>
                <div className="ws-record-top"><div className="ws-record-title"><span className="ws-row-icon"><FileText size={18} /></span><div><h3>{doc.provider?.name || 'Provider'}</h3><p>{doc.documentType} · {doc.fileName}</p></div></div><Status value={doc.status} /></div>
                <a href={documentUrl(`/api/documents/${doc.id}`)} target="_blank" rel="noreferrer" className="ws-text-link">Open document <ArrowUpRight size={15} /></a>
                <div className="ws-form-grid">
                  <ActionForm endpoint={`/api/admin/verification/documents/${doc.id}/approve`} buttonText="Approve" fields={{ note: '' }} onSuccess={reloadAll} />
                  <ActionForm endpoint={`/api/admin/verification/documents/${doc.id}/reject`} buttonText="Reject" fields={{ note: '' }} onSuccess={reloadAll} />
                  <ActionForm endpoint={`/api/admin/verification/documents/${doc.id}/more-info`} buttonText="Request more info" fields={{ note: 'Please provide additional information.' }} onSuccess={reloadAll} />
                </div>
              </article>
            ))}</div> : <Empty title="Nothing to review" text="Pending verification documents will appear here." />}
          </section>
        )}
      </>
    );
  }

  function renderCategories() {
    return (
      <>
        <Heading eyebrow="ADMINISTRATION" title="Service categories." text="Categories drive the catalogue and provider filters." />
        <section className="ws-card">
          <CardHeading title="Add a category" subtitle="New categories are inserted into the database." />
          <ActionForm endpoint="/api/admin/categories" className="ws-form-grid" buttonText="Add category" onSuccess={reloadAll}>
            <label>Name<input name="name" maxLength={100} required /></label>
            <label className="ws-span-2">Description<input name="description" maxLength={255} required /></label>
          </ActionForm>
        </section>
        <section className="ws-card">
          <CardHeading title="All categories" subtitle={`${categories.length} total`} />
          {categories.length ? <div className="ws-list">{categories.map((category) => (
            <div className="ws-list-row" key={category.id}>
              <span className="ws-row-icon"><Wrench size={17} /></span>
              <div className="ws-row-main"><strong>{category.name}</strong><small>{category.description}</small></div>
              <div className="ws-row-end"><Status value={category.isActive ? 'Active' : 'Inactive'} /></div>
              <ActionForm endpoint={`/api/admin/categories/${category.id}/toggle`} method="PATCH" fields={{ active: category.isActive ? 'false' : 'true' }} buttonText={category.isActive ? 'Deactivate' : 'Activate'} onSuccess={reloadAll} />
            </div>
          ))}</div> : <Empty title="No categories" text="Run the database seed to add the master category list." />}
        </section>
      </>
    );
  }

  function renderAnalytics() {
    return (
      <>
        <Heading eyebrow="ANALYTICS" title="Marketplace snapshot." text="A live overview of marketplace activity." />
        <div className="ws-stats">
          <div className="ws-stat"><div className="ws-stat-icon blue"><Users size={20} /></div><div className="ws-stat-copy"><span>Users</span><strong>{users.length}</strong><small>Registered accounts</small></div></div>
          <div className="ws-stat"><div className="ws-stat-icon green"><Wrench size={20} /></div><div className="ws-stat-copy"><span>Providers</span><strong>{providers.length}</strong><small>Professional profiles</small></div></div>
          <div className="ws-stat"><div className="ws-stat-icon amber"><CalendarDays size={20} /></div><div className="ws-stat-copy"><span>Bookings</span><strong>{bookings.length}</strong><small>All-time requests</small></div></div>
          <div className="ws-stat"><div className="ws-stat-icon violet"><Sparkles size={20} /></div><div className="ws-stat-copy"><span>Reviews</span><strong>{visibleReviews.length}</strong><small>Visible feedback</small></div></div>
        </div>
      </>
    );
  }

  const renderers = {
    overview: renderOverview,
    posts: renderPosts,
    bookings: renderBookings,
    quotes: renderQuotes,
    messages: renderMessages,
    wallet: renderWallet,
    reviews: renderReviews,
    notifications: renderNotifications,
    settings: renderSettings,
    support: renderSupport,
    users: renderUsers,
    verification: renderVerification,
    categories: renderCategories,
    analytics: renderAnalytics,
  };

  function readMap() {
    if (!user?.id) return {};
    try {
      return JSON.parse(localStorage.getItem(`kufix_chat_read_${user.id}`) || '{}');
    } catch {
      return {};
    }
  }

  function markThreadRead(threadId) {
    if (!user?.id || !threadId) return;
    const next = { ...readMap(), [threadId]: new Date().toISOString() };
    try {
      localStorage.setItem(`kufix_chat_read_${user.id}`, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setReadVersion((v) => v + 1);
  }

  function markAllThreadsRead() {
    if (!user?.id) return;
    const now = new Date().toISOString();
    const next = { ...readMap() };
    for (const t of threads) {
      if (t.kind !== 'support') next[t.id] = now;
    }
    try {
      localStorage.setItem(`kufix_chat_read_${user.id}`, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setReadVersion((v) => v + 1);
  }

  const lastRead = readMap();
  void readVersion;
  const directThreadIds = new Set(threads.filter((t) => t.kind !== 'support').map((t) => t.id));
  const unreadDirectMessages = messages.filter((m) => {
    if (!directThreadIds.has(m.threadId)) return false;
    if (m.senderId === user.id) return false;
    const seenAt = lastRead[m.threadId];
    return !seenAt || new Date(m.createdAt).getTime() > new Date(seenAt).getTime();
  });
  const unreadMessages = unreadDirectMessages.length;
  const unreadThreadIds = [...new Set(unreadDirectMessages.map((m) => m.threadId))];

  return (
    <DashboardShell role={role} name={user.name} email={user.email} tab={tab} unreadMessages={unreadMessages}>
      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      {(dashboard.error || community.error) && <div className="alert alert-error">{dashboard.error || community.error}</div>}
      {(dashboard.loading || community.loading) && <div className="ws-small-note">Loading workspace…</div>}
      {(renderers[tab] || renderOverview)()}
    </DashboardShell>
  );
}
