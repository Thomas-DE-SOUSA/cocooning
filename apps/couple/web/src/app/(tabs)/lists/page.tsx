import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { redirect } from 'next/navigation';

// Decision 0063: Courses and Tâches are hidden from the PWA, the Wishlist tab took the place of the Lists tab. The lists
// and their notes stay; restoring the tab brings this page back from git.
export default function ListsPage(): never {
    redirect(WebRouterEnum.WISHLIST);
}
