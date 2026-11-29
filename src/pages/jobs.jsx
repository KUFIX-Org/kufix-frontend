import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, ClipboardList, MapPin, Megaphone, ShieldCheck, Sparkles, Wrench } from 'lucide-react';
import { Footer, Header, PageBanner } from '../components/site.jsx';
import PostEngagement from '../components/post-engagement.jsx';
import { useApi } from '../lib/use-api.js';
import { useAuth } from '../lib/auth.jsx';

const dateText = (value) => new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));

export default function JobsPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const { data, loading } = useApi(`/api/public/community?page=${page}&limit=12`, { deps: [page] });
  const jobs = data?.jobs || [];
  const work = data?.work || [];
  const hasNextPage = data?.pagination?.jobs?.hasNextPage || data?.pagination?.work?.hasNextPage;
  const dashboardHref = '/dashboard?tab=posts';

  return (
    <>
      <Header />
      <main>
        <PageBanner
          eyebrow="KUFIX JOB BOARD"
          title="What do you need? What have you done?"
          description="Customers can post a request and receive offers from professionals. Providers can publish completed jobs to show their work."
        />
        <section className="jb-actions">
          <div className="container jb-actions-inner">
            <div className="jb-action-card">
              <span><Megaphone size={22} /></span>
              <div><strong>Need a professional?</strong><p>Describe the job, set your location and receive offers.</p></div>
              <Link className="ws-btn ws-btn-primary" to={dashboardHref}>{user ? 'Post what you need' : 'Post a request'} <ArrowRight size={15} /></Link>
            </div>
            <div className="jb-action-card alt">
              <span><CheckCircle2 size={22} /></span>
              <div><strong>Completed a job?</strong><p>Publish a job-done post and build trust with customers.</p></div>
              <Link className="ws-btn ws-btn-outline" to={user ? dashboardHref : '/become-a-provider'}>{user ? 'Post a job done' : 'Join as a provider'} <ArrowRight size={15} /></Link>
            </div>
          </div>
        </section>
        <section className="section jb-section">
          <div className="container">
            <div className="section-top">
              <div>
                <div className="eyebrow"><span className="eyebrow-line" /> OPEN REQUESTS</div>
                <h2>Fresh jobs from<br /><em>real customers.</em></h2>
                <p className="section-subtext">
                  {jobs.length ? `${jobs.length} open ${jobs.length === 1 ? 'request' : 'requests'} across Abuja.` : 'No open requests right now. New jobs will appear here.'}
                </p>
              </div>
              {user?.role === 'provider' && <Link to={dashboardHref} className="text-link">Offer on requests <ArrowUpRight size={17} /></Link>}
            </div>
            {jobs.length ? (
              <div className="jb-grid">
                {jobs.map((job) => {
                  return (
                    <article className="jb-card" key={job.id}>
                      <div className="jb-card-top">
                        <span className="jb-category">{job.category}</span>
                        <span className={`ws-badge ${job.urgency === 'Urgent' ? 'pending' : 'open'}`}><span />{job.urgency}</span>
                      </div>
                      <h3>{job.title}</h3>
                      <p>{job.description.length > 180 ? `${job.description.slice(0, 180)}…` : job.description}</p>
                      <div className="jb-meta">
                        <span><MapPin size={14} />{job.location}</span>
                        <span><CalendarDays size={14} />{dateText(job.createdAt)}</span>
                        {job.budget && <span><Wrench size={14} />{job.budget}</span>}
                      </div>
                      <div className="jb-card-foot">
                        <span>{job.offerCount} {job.offerCount === 1 ? 'offer' : 'offers'} · {job.customerName}</span>
                        <Link to={dashboardHref} className="ws-text-link">Offer to help <ArrowRight size={14} /></Link>
                      </div>
                      <PostEngagement postType="job" postId={job.id} referrer="/jobs" />
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="jb-empty">
                <ClipboardList size={26} />
                <h3>{loading ? 'Loading requests…' : 'No open requests yet'}</h3>
                <p>Be the first to post what you need.</p>
                <Link className="ws-btn ws-btn-primary" to={dashboardHref}>Post a request</Link>
              </div>
            )}
          </div>
        </section>
        <section className="section jb-work-section">
          <div className="container">
            <div className="section-top">
              <div>
                <div className="eyebrow"><span className="eyebrow-line" /> JOB DONE</div>
                <h2>Work worth<br /><em>talking about.</em></h2>
                <p className="section-subtext">Completed-work posts shared by professionals. These are self-published updates, not verified reviews.</p>
              </div>
            </div>
            {work.length ? (
              <div className="jb-work-grid">
                {work.map((post) => (
                  <article className="jb-work-card" key={post.id}>
                    {post.imageUrl ? <img src={post.imageUrl} alt="" className="jb-work-image" loading="lazy" /> : <div className="jb-work-placeholder"><CheckCircle2 size={27} /></div>}
                    <div className="jb-work-body">
                      <span className="jb-category">{post.category}</span>
                      <h3>{post.title}</h3>
                      <p>{post.description.length > 150 ? `${post.description.slice(0, 150)}…` : post.description}</p>
                      <div className="jb-meta">
                        <span><MapPin size={14} />{post.location}</span>
                        <span><CalendarDays size={14} />Completed {post.completedOn}</span>
                      </div>
                      <div className="jb-card-foot">
                        <span>{post.providerName}</span>
                        <Link to={`/professionals/${post.providerId}`} className="ws-text-link">View profile <ArrowRight size={14} /></Link>
                      </div>
                    </div>
                    <PostEngagement postType="work" postId={post.id} referrer="/jobs" />
                  </article>
                ))}
              </div>
            ) : (
              <div className="jb-empty">
                <Sparkles size={26} />
                <h3>No completed-work posts yet</h3>
                <p>Providers can publish their first job-done post from the dashboard.</p>
                <Link className="ws-btn btn-outline" to="/become-a-provider">Become a provider</Link>
              </div>
            )}
            {(page > 1 || hasNextPage) && (
              <nav className="jb-pagination" aria-label="Community pages">
                <button type="button" disabled={page === 1 || loading} onClick={() => setPage((value) => value - 1)}>
                  Previous
                </button>
                <span>Page {page}</span>
                <button type="button" disabled={!hasNextPage || loading} onClick={() => setPage((value) => value + 1)}>
                  Next
                </button>
              </nav>
            )}
          </div>
        </section>
        <section className="final-cta">
          <div className="container final-inner">
            <div className="final-icon"><ShieldCheck size={25} /></div>
            <h2>Keep it clear. Keep it safe.</h2>
            <p>Agree the scope before work starts, and use chat for questions rather than sharing private details.</p>
            <div>
              <Link to="/professionals" className="btn btn-white">Find a professional <ArrowUpRight size={18} /></Link>
              <Link to="/dashboard?tab=messages" className="btn btn-outline-white">Message customer care <ArrowRight size={18} /></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
