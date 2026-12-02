import { loadInstantPhotoFile } from '@/modules/messaging';
import { toPhotoFileResponse } from '@/shared/application/photo-file/photo-file-answer';

type Context = {
    readonly params: Promise<{ readonly instantPhotoId: string }>;
};

// Read for the signed-in partner on every request (decision 0036).
export const dynamic = 'force-dynamic';

// The bytes of a photo of the feed (core-frontend.md rule 12), never stored by the browser nor the service worker.
export async function GET(_request: Request, { params }: Context) {
    return toPhotoFileResponse(
        await loadInstantPhotoFile((await params).instantPhotoId),
    );
}
