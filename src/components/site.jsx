import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  Brush,
  Building2,
  Bug,
  Car,
  ChevronDown,
  Cctv,
  Droplets,
  Flame,
  Grid3x3,
  Heart,
  Hammer,
  Home,
  Leaf,
  MapPin,
  Menu,
  Refrigerator,
  Search,
  Scissors,
  ShieldCheck,
  Shirt,
  Smartphone,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  Truck,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { useApi } from '../lib/use-api.js';
import SafeAvatar from './safe-avatar.jsx';

const iconMap = {
  Zap,
  Droplets,
  Snowflake,
  BatteryCharging,
  Hammer,
  Wrench,
  Sparkles,
  Brush,
  Grid3x3,
  Building2,
  Home,
  Flame,
  Cctv,
  Wifi,
  Sun,
  Bug,
  Leaf,
  Truck,
  Refrigerator,
  Smartphone,
  Scissors,
  Shirt,
  Car,
};

export function Logo({ light = false, to, variant = 'full' }) {
  const { user } = useAuth();
  const target = to || (user ? '/dashboard' : '/');
  const src = light
    ? '/images/kufix-logo-light.svg'
    : variant === 'mark'
    ? '/images/kufix-logo-mark.svg'
    : variant === 'name'
    ? '/images/kufix-logo-name.svg'
    : '/images/kufix-logo.svg';
  const width = variant === 'mark' ? 36 : 180;
  const height = variant === 'mark' ? 35 : 47;
  return (
    <Link to={target} className={`logo ${light ? 'logo-light' : ''} ${variant === 'mark' ? 'logo-sign' : ''}`} aria-label={user ? 'KUFIX dashboard' : 'KUFIX home'}>
      <img
        src={src}
        alt={variant === 'full' ? 'KUFIX — Find Skills. Get Connected. Get it Done.' : 'KUFIX'}
        width={width}
        height={height}
      />
    </Link>
  );
}

export function Header() {
  const { user } = useAuth();
  return (
    <header className="site-header">
      <div className="container nav-inner">
        <Logo />
        <nav className="desktop-nav" aria-label="Main navigation">
          {user ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/professionals">Find professionals</Link>
              <Link to="/jobs">Job board</Link>
              <Link to={user.role === 'customer' ? '/request-quote' : '/dashboard?tab=posts'}>
                {user.role === 'customer' ? 'Request a quote' : 'My workspace'}
              </Link>
            </>
          ) : (
            <>
              <Link to="/services">Explore services</Link>
              <Link to="/professionals">Find professionals</Link>
              <Link to="/jobs">Job board</Link>
              <Link to="/#how-it-works">How it works</Link>
              <Link to="/become-a-provider">Become a provider</Link>
            </>
          )}
        </nav>
        <div className="nav-actions">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary nav-signup">
              My dashboard <ArrowUpRight size={16} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="nav-login">Log in</Link>
              <Link to="/signup" className="btn btn-primary nav-signup">
                Get started <ArrowUpRight size={16} />
              </Link>
            </>
          )}
        </div>
        <details className="mobile-nav">
          <summary aria-label="Open menu"><Menu size={25} /></summary>
          <div className="mobile-nav-panel">
            {user ? (
              <>
                <Link to="/dashboard">My dashboard</Link>
                <Link to="/professionals">Find professionals</Link>
                <Link to="/jobs">Job board</Link>
                <Link to={user.role === 'customer' ? '/request-quote' : '/dashboard?tab=posts'}>
                  {user.role === 'customer' ? 'Request a quote' : 'My workspace'}
                </Link>
                <Link to="/dashboard?tab=support">Support</Link>
              </>
            ) : (
              <>
                <Link to="/services">Explore services</Link>
                <Link to="/professionals">Find professionals</Link>
                <Link to="/jobs">Job board</Link>
                <Link to="/#how-it-works">How it works</Link>
                <Link to="/become-a-provider">Become a provider</Link>
                <Link to="/about">About us</Link>
                <Link to="/contact">Contact</Link>
                <Link to="/login">Log in</Link>
                <Link to="/signup" className="btn btn-primary">Get started</Link>
              </>
            )}
          </div>
        </details>
      </div>
    </header>
  );
}

export function Footer() {
  const { user } = useAuth();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo light />
            <p>Connecting you to the right skills<br />for every job, big or small.</p>
            <span className="footer-location"><MapPin size={15} /> Starting in Abuja, Nigeria</span>
          </div>
          <div>
            <h4>Explore</h4>
            {!user && <Link to="/services">All services</Link>}
            <Link to="/professionals">Find professionals</Link>
            <Link to="/jobs">Job board</Link>
            <Link to="/request-quote">Request a quote</Link>
            {!user && <Link to="/#how-it-works">How it works</Link>}
          </div>
          <div>
            <h4>KUFIX</h4>
            {user ? (
              <>
                <Link to="/dashboard">My dashboard</Link>
                <Link to="/dashboard?tab=bookings">Bookings</Link>
                <Link to="/dashboard?tab=messages">Messages</Link>
              </>
            ) : (
              <>
                <Link to="/about">About us</Link>
                <Link to="/become-a-provider">Become a provider</Link>
                <Link to="/contact">Contact us</Link>
                <Link to="/dashboard">My dashboard</Link>
              </>
            )}
          </div>
          <div>
            <h4>Support</h4>
            <Link to={user ? '/dashboard?tab=support' : '/contact'}>Help & support</Link>
            {!user && <Link to="/privacy">Privacy policy</Link>}
            {!user && <Link to="/terms">Terms of use</Link>}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} KUFIX. All rights reserved.</span>
          <span>Made for the way Nigeria works <Heart className="heart" size={12} aria-hidden="true" /></span>
        </div>
      </div>
    </footer>
  );
}

export function CategoryIcon({ name, icon, size = 27 }) {
  const Icon = icon && iconMap[icon] ? iconMap[icon] : name && iconMap[name] ? iconMap[name] : Wrench;
  return <Icon size={size} strokeWidth={1.8} />;
}

export function CategoryCards() {
  const { data } = useApi('/api/categories');
  const categories = data?.categories || [];
  return (
    <div className="category-grid">
      {categories.map((category) => (
        <Link
          key={category.slug}
          to={`/professionals?category=${encodeURIComponent(category.name)}`}
          className="category-card"
        >
          <div className={`category-icon ${category.tone}`}>
            <CategoryIcon name={category.name} icon={category.icon} />
          </div>
          <div className="category-content">
            <h3>{category.name}</h3>
            <p>{category.description}</p>
          </div>
          <span className="category-arrow"><ArrowUpRight size={19} /></span>
        </Link>
      ))}
    </div>
  );
}

export function ProviderCard({ provider, review }) {
  const allServices = [
    provider.category,
    ...String(provider.servicesOffered || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .filter((item) => item !== provider.category),
  ];
  const initials = provider.name
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('');

  return (
    <article className="provider-card">
      <div className="provider-card-top">
        <div className="avatar">
          {provider.avatar ? (
            <SafeAvatar src={provider.avatar} alt={provider.name} initials={initials} />
          ) : (
            <span>{initials}</span>
          )}
        </div>
        <div className="provider-info">
          <h3>{provider.name}</h3>
          <p className="provider-category">{provider.category}</p>
          <span className="provider-services">
            {allServices.length > 1 ? ` +${allServices.length - 1} more` : ' '}
          </span>
        </div>
        <span className="provider-available"><span /> {provider.available ? 'Available' : 'Unavailable'}</span>
      </div>
      <div className="provider-meta">
        <span><MapPin size={15} />{provider.location}</span>
        {review && review.count > 0 ? (
          <span><Star size={15} fill="currentColor" />{review.average.toFixed(1)} ({review.count})</span>
        ) : (
          <span className="new-profile">New profile</span>
        )}
      </div>
      <p className="provider-bio">{provider.bio}</p>
      {allServices.length > 1 && (
        <div className="provider-pills">
          {allServices.map((service) => <span key={service} className="provider-pill">{service}</span>)}
        </div>
      )}
      <div className="provider-card-bottom">
        <span className="profile-label">
          {provider.verification === 'Not verified' ? (
            'Verification pending'
          ) : (
            <><ShieldCheck size={14} />{provider.verification}</>
          )}
        </span>
        <Link to={`/professionals/${provider.id}`} className="provider-link">
          View profile <ArrowRight size={17} />
        </Link>
      </div>
      <details className="provider-elaborate">
        <summary>Elaborate <span className="elaborate-toggle">+</span></summary>
        <div className="elaborate-body">
          <div className="elaborate-section">
            <small>WHAT THEY OFFER</small>
            <div className="provider-pills">
              {allServices.map((service) => <span key={service} className="provider-pill">{service}</span>)}
            </div>
          </div>
          <div className="elaborate-row"><span>Experience</span><strong>{provider.experience || 'Not detailed'}</strong></div>
          <div className="elaborate-row"><span>Serving</span><strong>{provider.area || provider.location}</strong></div>
          <div className="elaborate-row"><span>Verification</span><strong>{provider.verification}</strong></div>
        </div>
      </details>
    </article>
  );
}

export function SearchBar({ category = '', location = '' }) {
  const { data } = useApi('/api/categories');
  const categories = data?.categories || [];
  const navigate = useNavigate();
  return (
    <form
      className="search-bar"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const params = new URLSearchParams();
        if (form.get('category')) params.set('category', String(form.get('category')));
        if (form.get('location')) params.set('location', String(form.get('location')));
        navigate(`/professionals${params.toString() ? `?${params}` : ''}`);
      }}
    >
      <div className="search-field search-service">
        <span className="search-icon"><Search size={20} /></span>
        <div>
          <label htmlFor="search-category">What service do you need?</label>
          <select id="search-category" name="category" defaultValue={category}>
            <option value="">All services</option>
            {categories.map((item) => <option key={item.slug} value={item.name}>{item.name}</option>)}
          </select>
        </div>
        <ChevronDown size={15} className="field-chevron" />
      </div>
      <div className="search-divider" />
      <div className="search-field search-location">
        <span className="search-icon"><MapPin size={20} /></span>
        <div>
          <label htmlFor="search-location">Where do you need it?</label>
          <input id="search-location" name="location" defaultValue={location} placeholder="e.g. Wuse 2, Abuja" />
        </div>
      </div>
      <button className="btn btn-primary search-submit" type="submit">
        <Search size={19} /><span>Find professionals</span>
      </button>
    </form>
  );
}

export function PageBanner({ eyebrow, title, description }) {
  return (
    <section className="page-banner">
      <div className="container">
        <div className="eyebrow"><span className="eyebrow-line" />{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
