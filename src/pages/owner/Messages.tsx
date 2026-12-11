import { useSearchParams } from 'react-router-dom';
import { BubbleChatIcon, Mail01Icon } from '@hugeicons/react';
import { AppLayout } from '../../components/layout/AppLayout';
import { SegmentedPanel, SegmentedTabs, type SegmentedTab } from '../../components/ui/SegmentedTabs';
import { OwnerChatsPage } from './Chats';
import { OwnerInquiriesPage } from './Inquiries';
import type { OwnerRole } from '../../api/owner';

type View = 'chats' | 'inquiries';

const VIEWS: readonly SegmentedTab<View>[] = [
  { key: 'chats', label: 'Chats', icon: BubbleChatIcon },
  { key: 'inquiries', label: 'Inquiries', icon: Mail01Icon },
];

const ID_BASE = 'messages';

/**
 * /{role}/chats: conversations with clients, and inquiries about listings. Inquiries used to
 * be their own sidebar link (/{role}/inquiries, which now redirects here with ?tab=inquiries).
 * `?chat=<id>` still opens a conversation (Bookings links to it).
 */
export function OwnerMessagesPage({ role }: { role: OwnerRole }) {
  const [params, setParams] = useSearchParams();
  const view: View = params.get('tab') === 'inquiries' ? 'inquiries' : 'chats';

  const selectView = (next: View) => {
    const query = new URLSearchParams(params);
    if (next === 'chats') query.delete('tab');
    else {
      query.set('tab', next);
      query.delete('chat');
    }
    setParams(query, { replace: true });
  };

  return (
    <AppLayout role={role} title="Messages">
      <div className="mb-4">
        <SegmentedTabs tabs={VIEWS} value={view} onChange={selectView} label="Messages" idBase={ID_BASE} />
      </div>
      <SegmentedPanel idBase={ID_BASE} tabKey={view}>
        {view === 'inquiries' ? <OwnerInquiriesPage role={role} /> : <OwnerChatsPage role={role} />}
      </SegmentedPanel>
    </AppLayout>
  );
}
