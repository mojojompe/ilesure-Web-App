import { lazy, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loading02Icon, PencilEdit02Icon, FlashIcon } from '@hugeicons/react';
import { AppLayout } from '../../components/layout/AppLayout';
import { SegmentedPanel, SegmentedTabs, type SegmentedTab } from '../../components/ui/SegmentedTabs';
import type { OwnerRole } from '../../api/owner';

// Loaded on demand: Quick Add brings the video tooling, which the step-by-step wizard never needs.
const OwnerCreateListingPage = lazy(() => import('./CreateListing').then((m) => ({ default: m.OwnerCreateListingPage })));
const OwnerQuickAddPage = lazy(() => import('./QuickAdd').then((m) => ({ default: m.OwnerQuickAddPage })));

type Mode = 'steps' | 'quick';

const MODES: readonly SegmentedTab<Mode>[] = [
  { key: 'steps', label: 'Step by step', icon: PencilEdit02Icon },
  { key: 'quick', label: 'Quick Add (paste a post)', icon: FlashIcon },
];

const ID_BASE = 'add-listing';

/**
 * /{role}/create-listing: one place to add a listing, in either of two ways. Quick Add used to
 * be its own sidebar link and page (/{role}/quick-add, which now redirects here with
 * ?mode=quick). Each way keeps its own saved draft, so switching never loses work.
 */
export function OwnerAddListingPage({ role }: { role: OwnerRole }) {
  const [params, setParams] = useSearchParams();
  const mode: Mode = params.get('mode') === 'quick' ? 'quick' : 'steps';

  const selectMode = (next: Mode) => {
    const query = new URLSearchParams(params);
    if (next === 'steps') query.delete('mode');
    else query.set('mode', next);
    setParams(query, { replace: true });
  };

  return (
    <AppLayout role={role} title="Add Listing">
      <div className="flex justify-center mb-5">
        <SegmentedTabs tabs={MODES} value={mode} onChange={selectMode} label="How to add the listing" idBase={ID_BASE} />
      </div>
      <SegmentedPanel idBase={ID_BASE} tabKey={mode}>
        <Suspense
          fallback={
            <div className="flex items-center justify-center h-64" role="status" aria-label="Loading">
              <Loading02Icon className="w-8 h-8 animate-spin text-mustard" />
            </div>
          }
        >
          {mode === 'quick' ? <OwnerQuickAddPage role={role} /> : <OwnerCreateListingPage role={role} />}
        </Suspense>
      </SegmentedPanel>
    </AppLayout>
  );
}
