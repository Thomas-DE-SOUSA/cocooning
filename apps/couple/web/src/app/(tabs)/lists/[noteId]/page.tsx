import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { redirect } from 'next/navigation';

// Decision 0063: a list is hidden from the PWA with its tab, so its page leads to the Wishlist tab too.
export default function NoteListPage(): never {
    redirect(WebRouterEnum.WISHLIST);
}
