import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '@cocooning/couple-server-business-logic/wishlist';
import type { PublicAddressGuard } from './public-address.guard';
import { readBoundedBody } from './bounded-body';

export type FetchFunction = typeof fetch;

export type GuardedRequest = {
    readonly accept: string;
    readonly maxBytes: number;
    // A page is cut at maxBytes, its head holds what « Remplir » reads; an image past it is refused.
    readonly overflow: 'truncate' | 'refuse';
};

export type GuardedResponse = {
    readonly finalUrl: URL;
    readonly contentType: string;
    readonly bytes: Uint8Array;
};

// A handful of redirects covers a shop and its CDN; more is a loop or a trap.
export const MAX_REDIRECTS = 5;
const REDIRECT_STATUSES: ReadonlyArray<number> = [301, 302, 303, 307, 308];
const USER_AGENT = 'Mozilla/5.0 (compatible; Cocooning)';

const unreadable = (): WishlistException =>
    new WishlistException({
        code: WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
        message: 'The address could not be read',
    });

// Decision 0061: follows the redirects by hand so that PublicAddressGuard checks every address, bounded by one
// deadline for the whole read (WEB_SEARCH_TIMEOUT_MS, decision 0054) and by maxBytes.
export class GuardedFetch {
    constructor(
        private readonly guard: PublicAddressGuard,
        private readonly timeoutMs: number,
        private readonly fetchFunction: FetchFunction = fetch,
    ) {}

    read(url: string, request: GuardedRequest): Promise<GuardedResponse> {
        const signal = AbortSignal.timeout(this.timeoutMs);
        return this.follow(new URL(url), request, signal, MAX_REDIRECTS);
    }

    // One hop: check the address, fetch it without following, then follow its redirect if any, checked again.
    private async follow(
        url: URL,
        request: GuardedRequest,
        signal: AbortSignal,
        redirectsLeft: number,
    ): Promise<GuardedResponse> {
        await this.guard.ensurePublic(url);
        const response = await this.fetchFunction(url, {
            headers: { 'accept': request.accept, 'user-agent': USER_AGENT },
            redirect: 'manual',
            signal,
        });
        const next = this.redirectOf(response, url);
        if (next === null) return this.bodyOf(response, url, request);
        await response.body?.cancel();
        if (redirectsLeft === 0) throw unreadable();
        return this.follow(next, request, signal, redirectsLeft - 1);
    }

    private redirectOf(response: Response, current: URL): URL | null {
        if (!REDIRECT_STATUSES.includes(response.status)) return null;
        const location = response.headers.get('location');
        if (location === null) throw unreadable();
        return new URL(location, current);
    }

    private async bodyOf(
        response: Response,
        finalUrl: URL,
        request: GuardedRequest,
    ): Promise<GuardedResponse> {
        if (!response.ok) {
            await response.body?.cancel();
            throw unreadable();
        }
        return {
            finalUrl,
            contentType: response.headers.get('content-type') ?? '',
            bytes: await readBoundedBody(response, request),
        };
    }
}
