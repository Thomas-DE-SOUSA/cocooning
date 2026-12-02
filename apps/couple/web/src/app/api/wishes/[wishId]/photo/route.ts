import { loadWishPhotoFile } from '@/modules/wishlist';
import { toPhotoFileResponse } from '@/shared/application/photo-file/photo-file-answer';

type Context = {
    readonly params: Promise<{ readonly wishId: string }>;
};

// Read for the signed-in partner on every request (decision 0036).
export const dynamic = 'force-dynamic';

// The photo of a wish (R2), for both partners, never stored by the browser nor the service worker.
export async function GET(_request: Request, { params }: Context) {
    return toPhotoFileResponse(await loadWishPhotoFile((await params).wishId));
}
