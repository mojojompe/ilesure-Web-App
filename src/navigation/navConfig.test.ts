import { describe, it, expect } from 'vitest';
import appSource from '../App.tsx?raw';
import {
  GROUP_ORDER, isActiveItem, navKeyFor, PORTAL_REDIRECTS, portalNav, readSidebarCollapsed, redirectTarget,
  SIDEBAR_COLLAPSED_KEY, writeSidebarCollapsed, type NavItem,
} from './navConfig';

const all = (nav: ReturnType<typeof portalNav>): NavItem[] => [...nav.top, ...nav.groups.flatMap((g) => g.items), ...nav.footer];
const labels = (items: NavItem[]) => items.map((i) => i.label);

describe('portal sidebar', () => {
  it('groups the agent sidebar', () => {
    const nav = portalNav('agent', 'agent');
    expect(labels(nav.top)).toEqual(['Dashboard']);
    expect(nav.groups.map((g) => [g.title, labels(g.items)])).toEqual([
      ['Listings', ['My Listings', 'Add Listing']],
      ['Clients', ['Bookings', 'Messages']],
      ['Business', ['Payments', 'Analytics', 'Reward Store']],
    ]);
    expect(labels(nav.footer)).toEqual(['Notifications', 'Help & Support', 'Settings']);
  });

  it('gives a company its Team group and company paths', () => {
    const nav = portalNav('company', 'company');
    expect(nav.groups.map((g) => g.title)).toEqual(['Listings', 'Clients', 'Team', 'Business']);
    expect(labels(nav.groups[0].items)).toEqual(['All Listings', 'Add Listing']);
    expect(all(nav).every((i) => i.path === '/company' || i.path.startsWith('/company/'))).toBe(true);
  });

  it('never shows Payments to a sub-agent, and still does to a landlord', () => {
    expect(all(portalNav('agent', 'sub_agent')).some((i) => i.key === 'payments')).toBe(false);
    expect(all(portalNav('agent', 'landlord')).some((i) => i.key === 'payments')).toBe(true);
  });

  it('keeps every group to five links or fewer, in the set order', () => {
    for (const portal of ['agent', 'company'] as const) {
      const nav = portalNav(portal, portal);
      for (const group of nav.groups) expect(group.items.length).toBeLessThanOrEqual(5);
      const order = nav.groups.map((g) => GROUP_ORDER.indexOf(g.title));
      expect(order).toEqual([...order].sort((a, b) => a - b));
    }
  });

  it('no longer lists Quick Add, Archived or Inquiries', () => {
    for (const portal of ['agent', 'company'] as const) {
      const paths = all(portalNav(portal, portal)).map((i) => i.path);
      for (const gone of ['quick-add', 'archived', 'inquiries']) expect(paths).not.toContain(`/${portal}/${gone}`);
    }
  });

  it('points every link at a route that exists', () => {
    for (const portal of ['agent', 'company'] as const) {
      for (const item of all(portalNav(portal, portal))) {
        expect(appSource, `${item.path} has no route`).toContain(`path="${item.path}"`);
      }
    }
  });

});

describe('which link is active', () => {
  it('matches Dashboard only on its own page, others on their sub-pages', () => {
    const [dashboard] = portalNav('agent', 'agent').top;
    expect(isActiveItem(dashboard, '/agent')).toBe(true);
    expect(isActiveItem(dashboard, '/agent/listings')).toBe(false);
    expect(isActiveItem({ path: '/agent/listings' }, '/agent/listings/abc')).toBe(true);
    expect(isActiveItem({ path: '/agent/store' }, '/agent/storefront')).toBe(false);
  });

  it('names the section a page belongs to', () => {
    expect(navKeyFor('/agent/chats')).toBe('messages');
    expect(navKeyFor('/company/create-listing')).toBe('add-listing');
    expect(navKeyFor('/company')).toBe('dashboard');
    expect(navKeyFor('/agent/somewhere-else')).toBeNull();
  });
});

describe('old addresses', () => {
  it('sends each removed link to its new home, keeping the query', () => {
    expect(PORTAL_REDIRECTS.map((r) => r.from)).toEqual(['quick-add', 'archived', 'inquiries']);
    expect(redirectTarget('agent', 'create-listing?mode=quick', '')).toBe('/agent/create-listing?mode=quick');
    expect(redirectTarget('company', 'listings?status=archived', '?search=bodija')).toBe('/company/listings?search=bodija&status=archived');
    expect(redirectTarget('agent', 'chats?tab=inquiries', '?tab=other&x=1', '#top')).toBe('/agent/chats?tab=inquiries&x=1#top');
  });

  it('routes every old address for both roles', () => {
    expect(appSource).toContain('PORTAL_REDIRECTS.map');
    expect(appSource).not.toMatch(/path="\/(agent|company)\/(quick-add|archived|inquiries)"/);
  });
});

describe('remembered sidebar width', () => {
  const memory = () => {
    const data = new Map<string, string>();
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  };

  it('remembers collapsed, and starts open when nothing is saved', () => {
    const store = memory();
    expect(readSidebarCollapsed(store)).toBe(false);
    writeSidebarCollapsed(true, store);
    expect(store.getItem(SIDEBAR_COLLAPSED_KEY)).toBe('1');
    expect(readSidebarCollapsed(store)).toBe(true);
    writeSidebarCollapsed(false, store);
    expect(readSidebarCollapsed(store)).toBe(false);
  });

  it('copes with blocked storage', () => {
    const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    expect(readSidebarCollapsed(blocked)).toBe(false);
    expect(() => writeSidebarCollapsed(true, blocked)).not.toThrow();
  });
});
