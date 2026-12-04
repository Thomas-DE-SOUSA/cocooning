import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { redirect } from 'next/navigation';
import { loadMyCouple, resolveHomeDestination } from '@/modules/pairing';

// Read for the signed-in partner on every request, never prerendered at build (decision 0036).
export const dynamic = 'force-dynamic';

// Decision 0065: the app opens on the agenda; the notes are hidden, their data and code stay.
export default async function HomePage(): Promise<never> {
    const destination = resolveHomeDestination(await loadMyCouple());
    redirect(destination ?? WebRouterEnum.AGENDA);
}
