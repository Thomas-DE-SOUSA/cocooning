import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '@cocooning/couple-server-business-logic/wishlist';

type BodyBound = {
    readonly maxBytes: number;
    readonly overflow: 'truncate' | 'refuse';
};

const tooLarge = (maxBytes: number): WishlistException =>
    new WishlistException({
        code: WishlistExceptionCodeEnum.WISH_PHOTO_TOO_LARGE,
        message: 'Wish photo too large',
        context: { max: maxBytes },
    });

const declaredLength = (response: Response): number | null => {
    const raw = response.headers.get('content-length');
    const length = raw === null ? Number.NaN : Number(raw);
    return Number.isFinite(length) ? length : null;
};

const joined = (
    chunks: ReadonlyArray<Uint8Array>,
    size: number,
): Uint8Array => {
    const bytes = new Uint8Array(size);
    chunks.reduce((offset, chunk) => {
        bytes.set(chunk.subarray(0, size - offset), offset);
        return offset + chunk.length;
    }, 0);
    return bytes;
};

type Chunks = {
    readonly chunks: ReadonlyArray<Uint8Array>;
    readonly size: number;
};

// One chunk after the other, until the end of the body or the first byte past maxBytes.
async function readUpTo(
    reader: ReadableStreamDefaultReader<Uint8Array>,
    maxBytes: number,
    read: Chunks,
): Promise<Chunks & { readonly overflowed: boolean }> {
    const { done, value } = await reader.read();
    if (done) return { ...read, overflowed: false };
    const next = {
        chunks: [...read.chunks, value],
        size: read.size + value.length,
    };
    if (next.size <= maxBytes) return readUpTo(reader, maxBytes, next);
    await reader.cancel();
    return { ...next, overflowed: true };
}

// Reads the body chunk by chunk and stops at maxBytes: a page is cut there, an image past it is refused, and nothing
// past the bound is ever read (decision 0061).
export async function readBoundedBody(
    response: Response,
    { maxBytes, overflow }: BodyBound,
): Promise<Uint8Array> {
    const length = declaredLength(response);
    if (overflow === 'refuse' && length !== null && length > maxBytes) {
        await response.body?.cancel();
        throw tooLarge(maxBytes);
    }
    const body: ReadableStream<Uint8Array> | null = response.body;
    if (body === null) return new Uint8Array();
    const read = await readUpTo(body.getReader(), maxBytes, {
        chunks: [],
        size: 0,
    });
    if (read.overflowed && overflow === 'refuse') throw tooLarge(maxBytes);
    return joined(read.chunks, Math.min(read.size, maxBytes));
}
