/**
 * The agent and company portal sidebars, as data. The Sidebar renders this (and maps each
 * key to its icon); tests check it.
 *
 * Badges and hiding are keyed by `key`, never by label text, so renaming a link cannot break
 * a badge or show Payments to a sub-agent.
 */
export type PortalRole = 'agent' | 'company';
export type NavGroup = 'Listings' | 'Clients' | 'Team' | 'Business' | 'Account';
export type NavKey =
  | 'dashboard' | 'listings' | 'add-listing' | 'bookings' | 'messages' | 'agents'
  | 'payments' | 'analytics' | 'store' | 'notifications' | 'support' | 'settings';

export interface NavItem {
  key: NavKey;
  label: string;
  path: string;
  /** No group: shown on its own at the top (Dashboard). */
  group?: NavGroup;
  /** 'footer' items sit in the bottom block beside the profile. */
  placement?: 'main' | 'footer';
  badge?: 'bookings' | 'messages';
  /** Account roles that never see this link (the route guard refuses them too). */
  hideFor?: readonly string[];
  /** Only the exact path is "active" (Dashboard would otherwise match every page). */
  end?: boolean;
}

/** Group order in the sidebar. A group is drawn only if it has an item for the role. */
export const GROUP_ORDER: readonly NavGroup[] = ['Listings', 'Clients', 'Team', 'Business'];

function itemsFor(role: PortalRole): NavItem[] {
  const base = `/${role}`;
  const items: NavItem[] = [
    { key: 'dashboard', label: 'Dashboard', path: base, end: true },
    { key: 'listings', label: role === 'company' ? 'All Listings' : 'My Listings', path: `${base}/listings`, group: 'Listings' },
    { key: 'add-listing', label: 'Add Listing', path: `${base}/create-listing`, group: 'Listings' },
    { key: 'bookings', label: 'Bookings', path: `${base}/bookings`, group: 'Clients', badge: 'bookings' },
    { key: 'messages', label: 'Messages', path: `${base}/chats`, group: 'Clients', badge: 'messages' },
  ];
  if (role === 'company') {
    items.push({ key: 'agents', label: 'Agents', path: `${base}/agents`, group: 'Team' });
  }
  items.push(
    { key: 'payments', label: 'Payments', path: `${base}/payments`, group: 'Business', hideFor: ['sub_agent'] },
    { key: 'analytics', label: 'Analytics', path: `${base}/analytics`, group: 'Business' },
    { key: 'store', label: 'Reward Store', path: `${base}/store`, group: 'Business' },
    { key: 'notifications', label: 'Notifications', path: `${base}/notifications`, group: 'Account', placement: 'footer' },
    { key: 'support', label: 'Help & Support', path: `${base}/support`, group: 'Account', placement: 'footer' },
    { key: 'settings', label: 'Settings', path: `${base}/settings`, group: 'Account', placement: 'footer' },
  );
  return items;
}

export interface PortalNav {
  /** Items with no group (Dashboard), shown first. */
  top: NavItem[];
  groups: { title: NavGroup; items: NavItem[] }[];
  footer: NavItem[];
}

/**
 * The sidebar for a signed-in account. `accountRole` is the user's own role ('sub_agent',
 * 'landlord', ...), used for `hideFor`; `portal` is which side of the portal they are on.
 */
export function portalNav(portal: PortalRole, accountRole?: string | null): PortalNav {
  const visible = itemsFor(portal).filter((i) => !(accountRole && i.hideFor?.includes(accountRole)));
  return {
    top: visible.filter((i) => !i.group && i.placement !== 'footer'),
    groups: GROUP_ORDER
      .map((title) => ({ title, items: visible.filter((i) => i.group === title && i.placement !== 'footer') }))
      .filter((g) => g.items.length > 0),
    footer: visible.filter((i) => i.placement === 'footer'),
  };
}

/** Whether `pathname` is inside the item's page. */
export function isActiveItem(item: Pick<NavItem, 'path' | 'end'>, pathname: string): boolean {
  if (item.end) return pathname === item.path || pathname === `${item.path}/`;
  return pathname === item.path || pathname.startsWith(`${item.path}/`);
}

/** The nav item a page belongs to, for the page background and the like. */
export function navKeyFor(pathname: string): NavKey | null {
  const portal: PortalRole = pathname.startsWith('/company') ? 'company' : 'agent';
  const match = itemsFor(portal)
    .filter((i) => isActiveItem(i, pathname))
    .sort((a, b) => b.path.length - a.path.length)[0];
  return match?.key ?? null;
}

// ── Old addresses ─────────────────────────────────────────────────────────────────────────

/**
 * Links that were removed from the sidebar. Their pages now live elsewhere; the old address
 * (bookmarks, sent emails) is sent on with its query string kept.
 */
export const PORTAL_REDIRECTS: readonly { from: string; to: string }[] = [
  { from: 'quick-add', to: 'create-listing?mode=quick' },
  { from: 'archived', to: 'listings?status=archived' },
  { from: 'inquiries', to: 'chats?tab=inquiries' },
];

/** `to` (relative to /{role}/) with the incoming query merged in; `to`'s own parameters win. */
export function redirectTarget(role: PortalRole, to: string, incomingSearch: string, hash = ''): string {
  const [path, own = ''] = to.split('?');
  const params = new URLSearchParams(incomingSearch);
  new URLSearchParams(own).forEach((value, key) => params.set(key, value));
  const query = params.toString();
  return `/${role}/${path}${query ? `?${query}` : ''}${hash}`;
}

// ── Remembered sidebar width ─────────────────────────────────────────────────────────────

export const SIDEBAR_COLLAPSED_KEY = 'ilesure_portal_sidebar_collapsed';

export function readSidebarCollapsed(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): boolean {
  try {
    return storage?.getItem(SIDEBAR_COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeSidebarCollapsed(collapsed: boolean, storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? '1' : '0');
  } catch {
    // Storage blocked: the sidebar works, it just opens wide on the next page.
  }
}
