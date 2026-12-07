import { loadOutingMemoryPhotoFile } from '@/modules/outings';
import { toPhotoFileResponse } from '@/shared/application/photo-file/photo-file-answer';

type Context = {
    readonly params: Promise<{
        readonly outingId: string;
        readonly outingMemoryId: string;
    }>;
};

// Read for the signed-in partner on every request (decision 0036).
export const dynamic = 'force-dynamic';

// The photo of a memory (R12), following the visibility of its date, never stored by the browser nor the service worker.
export async function GET(_request: Request, { params }: Context) {
    const { outingId, outingMemoryId } = await params;
    return toPhotoFileResponse(
        await loadOutingMemoryPhotoFile(outingId, outingMemoryId),
    );
}
