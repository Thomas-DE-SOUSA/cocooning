import type { WishLinkPreview } from '../value-objects/wish-link-preview';

// Decision 0061: reads a page or an image whose address comes from the couple. The adapter refuses an address that is
// not http(s) or that leads to the local network, at every redirect (WISH_LINK_FORBIDDEN), and answers
// WISH_LINK_UNREADABLE for a page or an image it cannot read; it never logs the address (core.md rule 33).
export abstract class WishLinkReader {
    // R3: « Remplir », the title, image and price the page declares.
    abstract preview(url: string): Promise<WishLinkPreview>;
    // R3: the image « Remplir » found, read up to INSTANT_PHOTO_MAX_BYTES (WISH_PHOTO_TOO_LARGE past it).
    abstract readImage(url: string): Promise<Uint8Array>;
}
