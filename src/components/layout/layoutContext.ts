import { createContext, useContext } from 'react';

/**
 * Set by a page that already draws the portal frame (sidebar, header) around another page:
 * Add Listing around the wizard and Quick Add, Messages around Chats and Inquiries.
 *
 * An AppLayout rendered inside one draws nothing of its own and passes its subtitle up
 * (e.g. "Step 2 of 9"), so the pages it wraps did not have to be rewritten.
 */
export interface LayoutFrame {
  setSubtitle: (subtitle: string | undefined) => void;
}

export const LayoutFrameContext = createContext<LayoutFrame | null>(null);

export const useLayoutFrame = () => useContext(LayoutFrameContext);
