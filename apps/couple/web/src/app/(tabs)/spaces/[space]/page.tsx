import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { redirect } from 'next/navigation';

// Decision 0065: the notes are hidden from the PWA. Their data and code stay; restoring the tab brings this page back
// from git.
export default function HiddenNotesPage(): never {
    redirect(WebRouterEnum.AGENDA);
}
