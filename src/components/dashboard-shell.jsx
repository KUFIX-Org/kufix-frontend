import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Megaphone,
  MessageSquareText,
  MessagesSquare,
  Settings,
  ShieldCheck,
  Star,
  Users,
  WalletMinimal,
  Wrench,
} from 'lucide-react';
import { Logo } from './site.jsx';
import { useAuth } from '../lib/auth.jsx';

export const labels = {
  overview: 'Overview',
  posts: 'Posts',
  bookings: 'Bookings',
  quotes: 'Quote requests',
  messages: 'Messages',
  wallet: 'Wallet & escrow',
  reviews: 'Reviews',
  notifications: 'Notifications',
  settings: 'Profile & settings',
  support: 'Help & support',
  users: 'Users & providers',
  verification: 'Verification',
  categories: 'Services',
  analytics: 'Analytics',
};

const icons = {
  overview: LayoutDashboard,
  posts: Megaphone,
  bookings: CalendarDays,
  quotes: MessageSquareText,
  messages: MessagesSquare,
  wallet: WalletMinimal,
  reviews: Star,
  notifications: Bell,
  settings: Settings,
  support: LifeBuoy,
  users: Users,
  verification: ShieldCheck,
  categories: Wrench,
  analytics: BarChart3,
};

export const workspaceTabs = {
  customer: [
    'overview', 'posts', 'bookings', 'quotes', 'messages', 'wallet',
    'reviews', 'notifications', 'settings', 'support',
  ],
  provider: [
    'overview', 'posts', 'bookings', 'quotes', 'messages', 'wallet',
    'verification', 'reviews', 'notifications', 'settings', 'support',
  ],
  admin: [
    'overview', 'users', 'verification', 'wallet', 'categories', 'posts',
    'bookings', 'quotes', 'messages', 'reviews', 'support', 'analytics',
    'notifications', 'settings',
  ],
};

const workspaceGroups = {
  customer: [
    { label: 'Your activity', items: ['posts', 'bookings', 'quotes'] },
    { label: 'Communication', items: ['messages', 'support'] },
    { label: 'Account', items: ['wallet', 'reviews', 'notifications', 'settings'] },
  ],
  provider: [
    { label: 'Your work', items: ['posts', 'bookings', 'quotes'] },
    { label: 'Communication', items: ['messages', 'support'] },
    { label: 'Account', items: ['wallet', 'verification', 'reviews', 'notifications', 'settings'] },
  ],
  admin: [
    { label: 'People', items: ['users', 'verification'] },
    { label: 'Marketplace', items: ['categories', 'posts', 'bookings', 'quotes'] },
    { label: 'Communication', items: ['messages', 'support'] },
    { label: 'Account', items: ['wallet', 'reviews', 'notifications', 'settings'] },
    { label: 'Reports', items: ['analytics'] },
  ],
};

export function normalizeWorkspaceTab(role, tab) {
  return workspaceTabs[role]?.includes(tab) ? tab : 'overview';
}

export default function DashboardShell({ role, name, email, tab, children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const roleTitle =
    role === 'provider'
      ? 'Provider workspace'
      : role === 'admin'
      ? 'Admin workspace'
      : 'Customer workspace';

  async function signOut() {
    await logout();
    navigate('/');
  }

  return (
    <div className="ws-app">
      <aside className="ws-sidebar">
        <div className="ws-logo"><Logo /></div>
        <div className="ws-role">
          <span className="ws-role-icon">
            {role === 'provider' ? <Wrench size={16} /> : <ShieldCheck size={16} />}
          </span>
          <span>
            <strong>{roleTitle}</strong>
            <small>{email || 'KUFIX verified account'}</small>
          </span>
        </div>
        <div className="ws-nav-label">MENU</div>
        <nav className="ws-nav" aria-label="Dashboard navigation">
          <Link
            to="/dashboard?tab=overview"
            className={tab === 'overview' ? 'active' : ''}
            aria-current={tab === 'overview' ? 'page' : undefined}
          >
            <LayoutDashboard size={18} />
            <span>{labels.overview}</span>
            {tab === 'overview' && <span className="ws-active-dot" />}
          </Link>
          {workspaceGroups[role].map((group) => (
            <details className="ws-nav-group" key={group.label} open={group.items.includes(tab)}>
              <summary>
                <span>{group.label}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </summary>
              <div className="ws-nav-group-items">
                {group.items.map((key) => {
                  const Icon = icons[key];
                  const label =
                    key === 'bookings' && role === 'provider'
                      ? 'Job requests'
                      : key === 'quotes' && role === 'provider'
                      ? 'Quote opportunities'
                      : key === 'posts' && role === 'customer'
                      ? 'My requests'
                      : key === 'posts' && role === 'provider'
                      ? 'Jobs & my work'
                      : key === 'posts'
                      ? 'Job board'
                      : key === 'messages' && role === 'admin'
                      ? 'Support inbox'
                      : key === 'wallet' && role === 'admin'
                      ? 'Wallets & escrow'
                      : labels[key];
                  return (
                    <Link
                      to={`/dashboard?tab=${key}`}
                      key={key}
                      className={tab === key ? 'active' : ''}
                      aria-current={tab === key ? 'page' : undefined}
                    >
                      <Icon size={18} />
                      <span>{label}</span>
                      {tab === key && <span className="ws-active-dot" />}
                    </Link>
                  );
                })}
              </div>
            </details>
          ))}
        </nav>
        <div className="ws-side-bottom">
          <Link to="/"><ArrowUpRight size={17} /> Back to website</Link>
          <button type="button" onClick={signOut}><LogOut size={17} /> Log out</button>
        </div>
      </aside>
      <div className="ws-area">
        <header className="ws-topbar">
          <div className="ws-breadcrumb">
            <span>Workspace</span><span>/</span>
            <strong>{labels[tab] || 'Overview'}</strong>
          </div>
          <div className="ws-top-actions">
            <Link to="/dashboard?tab=notifications" className="ws-notification" aria-label="Notifications">
              <Bell size={19} /><span />
            </Link>
            <div className="ws-user">
              <span className="ws-user-avatar">{initials}</span>
              <span className="ws-user-copy"><strong>{name}</strong><small>{roleTitle}</small></span>
            </div>
            <button type="button" className="ws-top-logout" onClick={signOut} aria-label="Log out">
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="ws-main">{children}</main>
        <div className="ws-bottom-note">
          © {new Date().getFullYear()} KUFIX <span>·</span> Find Skills. Get Connected. Get it Done.
        </div>
      </div>
    </div>
  );
}
