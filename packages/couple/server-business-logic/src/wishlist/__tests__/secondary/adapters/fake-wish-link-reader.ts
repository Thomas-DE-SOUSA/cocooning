import type { WishlistException } from '../../../domain/exceptions/wishlist.exception';
import { WishLinkReader } from '../../../domain/ports/wish-link-reader';
import type { WishLinkPreview } from '../../../domain/value-objects/wish-link-preview';

const NOTHING_FOUND: WishLinkPreview = {
    title: null,
    imageUrl: null,
    priceCents: null,
};

// The pages and images of the web, by address; an unknown address answers what the spec chose as failure.
export class FakeWishLinkReader extends WishLinkReader {
    private previews: ReadonlyMap<string, WishLinkPreview> = new Map();
    private images: ReadonlyMap<string, Uint8Array> = new Map();
    private failure: WishlistException | null = null;
    readAddresses: ReadonlyArray<string> = [];

    givenPage(url: string, preview: Partial<WishLinkPreview>): void {
        this.previews = new Map([
            ...this.previews,
            [url, { ...NOTHING_FOUND, ...preview }],
        ]);
    }

    givenImage(url: string, bytes: Uint8Array): void {
        this.images = new Map([...this.images, [url, bytes]]);
    }

    failWith(failure: WishlistException): void {
        this.failure = failure;
    }

    override preview(url: string): Promise<WishLinkPreview> {
        this.readAddresses = [...this.readAddresses, url];
        const preview = this.previews.get(url);
        return preview === undefined ? this.fail() : Promise.resolve(preview);
    }

    override readImage(url: string): Promise<Uint8Array> {
        this.readAddresses = [...this.readAddresses, url];
        const image = this.images.get(url);
        return image === undefined ? this.fail() : Promise.resolve(image);
    }

    private fail(): Promise<never> {
        return Promise.reject(
            this.failure ??
                new Error('FakeWishLinkReader: address not given by the spec'),
        );
    }
}
