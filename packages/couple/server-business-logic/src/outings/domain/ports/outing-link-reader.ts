import type { OutingLinkPreview } from '../value-objects/outing-link-preview';

// Decision 0069: reads a page or an image whose address comes from the couple, as the wishes do. The adapter refuses
// an address that is not http(s) or that leads to the local network, at every redirect (OUTING_LINK_FORBIDDEN), and
// answers OUTING_LINK_UNREADABLE for a page or an image it cannot read; it never logs the address (core.md rule 33).
export abstract class OutingLinkReader {
    // R6: « Remplir », the name, image, address and price range the page declares.
    abstract preview(url: string): Promise<OutingLinkPreview>;
    // R6: the image « Remplir » found, read up to INSTANT_PHOTO_MAX_BYTES (OUTING_PHOTO_TOO_LARGE past it).
    abstract readImage(url: string): Promise<Uint8Array>;
}
