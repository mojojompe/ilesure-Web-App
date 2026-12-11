import { useState, useEffect, type ComponentType } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ownerApi } from '../../api/owner';
import { chatApi } from '../../api/chat';
import { clsx } from 'clsx';
import {
  Logout02Icon, DashboardSquare02Icon, Building04Icon, AddSquareIcon, TaskDone01Icon, Message01Icon, UserMultiple02Icon,
  CreditCardIcon, ChartIcon, Store02Icon, Notification02Icon, HelpCircleIcon, Settings02Icon,
} from '@hugeicons/react';
import { useAuth } from '../../api/authContext';
import type { UserRole } from '../../types';
import { isActiveItem, portalNav, type NavItem, type NavKey, type PortalRole } from '../../navigation/navConfig';

/** One icon per link. Messages has its own (it used to share Inquiries' and Bookings' look). */
const NAV_ICONS: Record<NavKey, ComponentType<{ className?: string }>> = {
  dashboard: DashboardSquare02Icon,
  listings: Building04Icon,
  'add-listing': AddSquareIcon,
  bookings: TaskDone01Icon,
  messages: Message01Icon,
  agents: UserMultiple02Icon,
  payments: CreditCardIcon,
  analytics: ChartIcon,
  store: Store02Icon,
  notifications: Notification02Icon,
  support: HelpCircleIcon,
  settings: Settings02Icon,
};

interface SidebarProps {
  isOpen: boolean;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onClose: () => void;
  role: UserRole;
}

export function Sidebar({ isOpen, isCollapsed, onToggleCollapse, onClose, role }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const accountRole = user?.role || role;
  // Which side of the portal: a company admin is on /company, everyone else on /agent.
  const portal: PortalRole = accountRole === 'company' ? 'company' : 'agent';
  const nav = portalNav(portal, accountRole);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate('/login');
  };

  const [pendingBookings, setPendingBookings] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const bookingsRes = await ownerApi(portal).getBookings({ status: 'pending' });
        if (bookingsRes.success) {
          setPendingBookings(bookingsRes.data.pagination?.totalItems || bookingsRes.data.bookings.length);
        }

        const chatsRes = await chatApi.getChats();
        if (chatsRes.success && chatsRes.data?.chats) {
          const totalUnread = chatsRes.data.chats.reduce((acc, chat) => acc + (chat.unreadCount || 0), 0);
          setUnreadMessages(totalUnread);
        }
      } catch (err) {
        console.error('Error fetching sidebar counts', err);
      }
    };
    fetchCounts();
  }, [portal]);

  const badgeFor = (item: NavItem) => {
    if (item.badge === 'bookings' && pendingBookings > 0) {
      return { count: pendingBookings, cls: 'bg-mustard-light text-burnt-brown-dark', label: `${pendingBookings} pending` };
    }
    if (item.badge === 'messages' && unreadMessages > 0) {
      return { count: unreadMessages, cls: 'bg-status-error text-white', label: `${unreadMessages} unread` };
    }
    return null;
  };

  const renderItem = (item: NavItem) => {
    const { key, path, label } = item;
    const Icon = NAV_ICONS[key];
    const isActive = isActiveItem(item, location.pathname);
    const badge = badgeFor(item);
    return (
      <NavLink
        key={key}
        to={path}
        end={item.end}
        onClick={onClose}
        title={isCollapsed ? (badge ? `${label} (${badge.label})` : label) : undefined}
        aria-label={isCollapsed ? (badge ? `${label}, ${badge.label}` : label) : undefined}
        className={clsx(
          'relative flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-clay-sm text-sm font-medium transition-all duration-150 group mx-1',
          isActive ? 'bg-white/12 text-white nav-active' : 'text-white/65 hover:text-white hover:bg-white/8',
          isCollapsed && 'justify-center px-0',
        )}
      >
        <Icon className={clsx(
          'w-5 h-5 flex-shrink-0 transition-transform duration-150',
          isActive ? 'text-mustard-light' : key === 'settings' ? 'group-hover:rotate-45' : 'group-hover:scale-110',
        )} />
        {!isCollapsed && <span className="truncate">{label}</span>}
        {badge && !isCollapsed && (
          <span className={clsx('ml-auto text-[10px] font-bold rounded-pill px-2 py-0.5 min-w-[20px] text-center', badge.cls)} aria-label={badge.label}>
            {badge.count}
          </span>
        )}
        {badge && isCollapsed && (
          // In the icon rail a dot says "something is waiting"; the number is in the tooltip.
          <span className={clsx('absolute top-1.5 right-3 w-2.5 h-2.5 rounded-full border-2 border-burnt-brown-dark', badge.cls)} aria-hidden="true" />
        )}
      </NavLink>
    );
  };

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={onClose}
        />
      )}
      <aside className={clsx(
        'fixed left-0 top-0 bottom-0 bg-sidebar-gradient shadow-sidebar-pill z-30 flex flex-col overflow-hidden transition-all duration-300',
        isOpen ? 'translate-x-0' : '-translate-x-full',
        'md:translate-x-0 md:left-3 md:top-3 md:bottom-3 md:rounded-[28px]',
        isCollapsed ? 'w-20' : 'w-[250px]'
      )}>
        <div className={clsx("flex items-center px-5 py-5 border-b border-white/10 transition-all duration-300", isCollapsed ? "justify-center gap-0" : "gap-3 justify-between")}>
          <div className="flex items-center gap-3 overflow-hidden cursor-pointer" onClick={onToggleCollapse}>
            <div className="w-10 h-10 rounded-clay-sm overflow-hidden bg-white/10 flex items-center justify-center flex-shrink-0 shadow-clay-sm">
              <img src="/NoBG Logo.png" alt="iléSure" className="w-8 h-8 object-contain" />
            </div>
            <div className={clsx("transition-all duration-300 whitespace-nowrap", isCollapsed ? "w-0 opacity-0 hidden" : "w-auto opacity-100 block")}>
              <div className="text-white font-bold text-lg leading-tight tracking-tight">{typeof user?.companyId === 'object' ? (user.companyId.name || user.companyId.tradingName) : 'iléSure'}</div>
              <div className="text-white/50 text-xs font-medium tracking-widest uppercase">
                {role === 'company' ? 'Company' : role === 'sub_agent' ? 'Sub-Agent' : 'Agent / Landlord'}
              </div>
            </div>
          </div>
        </div>

        <nav aria-label="Main" className="flex-1 px-3 py-4 overflow-y-auto">
          <div className="space-y-0.5">{nav.top.map(renderItem)}</div>
          {nav.groups.map(({ title, items }) => (
            <div key={title} className="mt-4" role="group" aria-label={title}>
              {isCollapsed ? (
                // The icon rail has no room for labels: a thin line separates the groups.
                <div className="mx-4 mb-2 border-t border-white/10" aria-hidden="true" />
              ) : (
                <div className="text-white/30 text-[10px] font-bold uppercase tracking-widest px-3 mb-2">{title}</div>
              )}
              <div className="space-y-0.5">{items.map(renderItem)}</div>
            </div>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-white/10 space-y-1">
          {!isCollapsed && role === 'sub_agent' && (
            <div className="px-3 py-2 mb-2 rounded-clay-sm bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/50 font-bold uppercase tracking-wider mb-0.5">Affiliated Company</div>
              <div className="text-white/80 text-xs font-medium truncate">
                {(typeof user?.companyId === 'object' 
                  ? user.companyId.name || user.companyId.tradingName 
                  : user?.company?.name) || 'Company'}
              </div>
            </div>
          )}
          <div role="group" aria-label="Account" className="space-y-0.5">{nav.footer.map(renderItem)}</div>
          <div className={clsx(
            "flex items-center gap-3 px-3 py-3 mt-2 rounded-clay-sm bg-white/8",
            isCollapsed && "justify-center px-0"
          )}>
            <div className="w-8 h-8 rounded-pill bg-mustard-light flex items-center justify-center text-burnt-brown-dark font-bold text-sm flex-shrink-0 cursor-pointer" onClick={() => isCollapsed && setShowLogoutModal(true)}>
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            {!isCollapsed && (
              <>
                <div className="flex-1 min-w-0">
                  <div className="text-white text-sm font-semibold truncate">{user?.fullName}</div>
                  <div className="text-white/40 text-xs truncate">
                    {role === 'sub_agent' ? 'Sub-Agent' : role === 'company' ? 'Company Admin' : 'Agent / Landlord'}
                  </div>
                </div>
                <button onClick={() => setShowLogoutModal(true)} className="text-white/40 hover:text-status-error transition-colors duration-150" title="Logout">
                  <Logout02Icon className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-clay-lg">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-full bg-burnt-brown-pale flex items-center justify-center mx-auto mb-4">
                <Logout02Icon className="w-7 h-7 text-burnt-brown" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary">Logout</h3>
              <p className="text-sm text-text-tertiary mt-1">Are you sure you want to logout?</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 px-4 py-2.5 rounded-clay-sm border border-clay-border text-text-secondary font-medium hover:bg-clay-border-light transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-2.5 rounded-clay-sm bg-burnt-brown text-white font-medium hover:bg-burnt-brown-dark transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}