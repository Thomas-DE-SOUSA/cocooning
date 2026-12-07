import { loadOutingPhotoFile } from '@/modules/outings';
import { toPhotoFileResponse } from '@/shared/application/photo-file/photo-file-answer';

type Context = {
    readonly params: Promise<{ readonly outingId: string }>;
};

// Read for the signed-in partner on every request (decision 0036).
export const dynamic = 'force-dynamic';

// The photo of a date (R3), for whoever sees it, never stored by the browser nor the service worker.
export async function GET(_request: Request, { params }: Context) {
    return toPhotoFileResponse(
        await loadOutingPhotoFile((await params).outingId),
    );
}
