import { useState } from 'react';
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
  PanelLeftClose,
  PanelLeftOpen,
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
    'reviews', 'settings', 'support',
  ],
  provider: [
    'overview', 'posts', 'bookings', 'quotes', 'messages', 'wallet',
    'verification', 'reviews', 'settings', 'support',
  ],
  admin: [
    'overview', 'users', 'verification', 'wallet', 'categories', 'posts',
    'bookings', 'quotes', 'messages', 'reviews', 'support', 'analytics',
    'settings',
  ],
};

const EXTRA_ACCESSIBLE_TABS = ['notifications'];

export function normalizeWorkspaceTab(role, tab) {
  if (workspaceTabs[role]?.includes(tab)) return tab;
  if (EXTRA_ACCESSIBLE_TABS.includes(tab)) return tab;
  return 'overview';
}

export default function DashboardShell({ role, name, email, tab, unreadMessages = 0, children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('kufix_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });

  function toggleSidebar() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('kufix_sidebar_collapsed', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }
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
    navigate('/', { replace: true });
  }

  return (
    <div className={`ws-app ${collapsed ? 'ws-collapsed' : ''}`}>
      <aside className="ws-sidebar">
        <div className="ws-logo-row">
          <div className="ws-logo"><Logo variant={collapsed ? 'mark' : 'full'} /></div>
          <button
            type="button"
            className="ws-collapse-btn"
            onClick={toggleSidebar}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand menu' : 'Collapse menu'}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>
        <div className="ws-nav-label">MENU</div>
        <nav className="ws-nav" aria-label="Dashboard navigation">
          {workspaceTabs[role].map((key) => {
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
                title={label}
              >
                <Icon size={18} />
                <span className="ws-nav-text">{label}</span>
                {key === 'messages' && unreadMessages > 0 && (
                  <span className="ws-nav-badge" aria-label={`${unreadMessages} unread messages`}>
                    {unreadMessages}
                  </span>
                )}
                {tab === key && <span className="ws-active-dot" />}
              </Link>
            );
          })}
        </nav>
        <div className="ws-side-bottom">
          <Link to="/professionals" title="Browse professionals">
            <ArrowUpRight size={17} /> <span className="ws-nav-text">Browse professionals</span>
          </Link>
          <button type="button" onClick={signOut} title="Log out">
            <LogOut size={17} /> <span className="ws-nav-text">Log out</span>
          </button>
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
        <main className={`ws-main ${tab === 'messages' ? 'ws-main-full' : ''}`}>{children}</main>
        {tab !== 'messages' && (
          <div className="ws-bottom-note">
            © {new Date().getFullYear()} KUFIX <span>·</span> Find Skills. Get Connected. Get it Done.
          </div>
        )}
      </div>
    </div>
  );
}
