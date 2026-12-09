import { loadGroceryLive } from '@/modules/groceries';

type Context = {
    readonly params: Promise<{ readonly kind: string }>;
};

// Read for the signed-in partner on every request, and never buffered: the response is a stream (decision 0078).
export const dynamic = 'force-dynamic';

// R10: the live stream of a list, relayed from the API with the session cookie; closed upstream when the phone leaves.
export async function GET(request: Request, { params }: Context) {
    return loadGroceryLive((await params).kind, request.signal);
}
