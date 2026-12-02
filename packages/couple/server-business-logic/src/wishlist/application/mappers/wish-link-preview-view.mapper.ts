import {
    type WishLinkPreview,
    toWishLinkPreview,
} from '../../domain/value-objects/wish-link-preview';

export type WishLinkPreviewView = WishLinkPreview;

// R3: only values the wish form accepts as they are prefill the card.
export const toWishLinkPreviewView = (
    preview: WishLinkPreview,
): WishLinkPreviewView => toWishLinkPreview(preview);
