import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { ListerRequirementsBanner } from './ListerRequirementsBanner';
import { FloatingAIChat } from '../support/FloatingAIChat';
import { LayoutFrameContext, useLayoutFrame, type LayoutFrame } from './layoutContext';
import { navKeyFor, readSidebarCollapsed, writeSidebarCollapsed, type NavKey } from '../../navigation/navConfig';
import type { UserRole } from '../../types';

interface AppLayoutProps {
  children: ReactNode;
  role: UserRole;
  title: string;
  subtitle?: string;
  onReload?: () => void;
}

/** The page background, chosen by the sidebar item the page belongs to. */
const BACKGROUNDS: Partial<Record<NavKey, string>> = {
  settings: '/bg_settings.png',
  notifications: '/bg_notification.png',
  listings: '/bg_listing.png',
  bookings: '/bg_booking.png',
  messages: '/bg_chat.png',
  analytics: '/bg_analytics.png',
  payments: '/bg_payment.png',
  agents: '/bg_team.png',
  support: '/bg_chat.png',
};

export function AppLayout(props: AppLayoutProps) {
  const frame = useLayoutFrame();
  // Inside a page that already drew the frame: draw only the content, and hand the subtitle up.
  if (frame) return <EmbeddedLayout frame={frame} subtitle={props.subtitle}>{props.children}</EmbeddedLayout>;
  return <FullLayout {...props} />;
}

function EmbeddedLayout({ frame, subtitle, children }: { frame: LayoutFrame; subtitle?: string; children: ReactNode }) {
  useEffect(() => {
    frame.setSubtitle(subtitle);
  }, [frame, subtitle]);
  return <>{children}</>;
}

const DESKTOP_QUERY = '(min-width: 768px)';

/** True at desktop widths. The icon-rail sidebar exists only there; the phone drawer is always full width. */
function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() => typeof window === 'undefined' || window.matchMedia(DESKTOP_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY);
    const update = () => setIsDesktop(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return isDesktop;
}

function FullLayout({ children, role, title, subtitle, onReload }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Remembered: every page renders its own AppLayout, so without this the sidebar sprang
  // open again on each navigation.
  const [savedCollapsed, setIsCollapsed] = useState(readSidebarCollapsed);
  const isDesktop = useIsDesktop();
  const isCollapsed = savedCollapsed && isDesktop;
  const [innerSubtitle, setInnerSubtitle] = useState<string | undefined>(undefined);
  const location = useLocation();
  const frame = useMemo<LayoutFrame>(() => ({ setSubtitle: setInnerSubtitle }), []);

  const toggleCollapsed = () => {
    // The phone drawer has no icon-rail form: tapping the logo there changes nothing.
    if (!isDesktop) return;
    setIsCollapsed((prev) => {
      writeSidebarCollapsed(!prev);
      return !prev;
    });
  };

  const navKey = navKeyFor(location.pathname.toLowerCase());
  const bgImage = (navKey && BACKGROUNDS[navKey]) || (location.pathname.includes('/profile') ? '/bg_profile.png' : '/bg_discover.png');

  const overlayColor = 'rgba(249, 248, 246, 0.85)';

  return (
    <div 
      className="min-h-screen bg-cover bg-center bg-fixed bg-no-repeat"
      style={{ backgroundImage: `linear-gradient(${overlayColor}, ${overlayColor}), url('${bgImage}')` }}
    >
      <Sidebar
        isOpen={sidebarOpen}
        isCollapsed={isCollapsed}
        onToggleCollapse={toggleCollapsed}
        onClose={() => setSidebarOpen(false)}
        role={role}
      />
      
      <div className={clsx("min-h-screen flex flex-col transition-all duration-300", isCollapsed ? "md:ml-20" : "md:ml-[260px]")}>
        <TopHeader
          onMenuClick={() => setSidebarOpen(true)}
          title={title}
          subtitle={innerSubtitle ?? subtitle}
          onReload={onReload}
          isCollapsed={isCollapsed}
        />
        <main className="flex-1 p-4 pt-24 md:px-6 md:pt-[6rem] overflow-x-hidden">
          <ListerRequirementsBanner role={role} />
          <LayoutFrameContext.Provider value={frame}>{children}</LayoutFrameContext.Provider>
        </main>
      </div>

      <FloatingAIChat />
    </div>
  );
}