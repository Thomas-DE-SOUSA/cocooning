import { loadGiftIdeaPhotoFile } from '@/modules/wishlist';
import { toPhotoFileResponse } from '@/shared/application/photo-file/photo-file-answer';

type Context = {
    readonly params: Promise<{ readonly giftIdeaId: string }>;
};

// Read for the signed-in partner on every request (decision 0036).
export const dynamic = 'force-dynamic';

// The photo of a gift idea (R14), for its author only (R13), never stored by the browser nor the service worker.
export async function GET(_request: Request, { params }: Context) {
    return toPhotoFileResponse(
        await loadGiftIdeaPhotoFile((await params).giftIdeaId),
    );
}
