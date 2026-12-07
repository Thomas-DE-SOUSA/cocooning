import {
    type OutingLinkPreview,
    toOutingLinkPreview,
} from '../../domain/value-objects/outing-link-preview';

export type OutingLinkPreviewView = OutingLinkPreview;

// R6: only values the date form accepts as they are prefill it.
export const toOutingLinkPreviewView = (
    preview: OutingLinkPreview,
): OutingLinkPreviewView => toOutingLinkPreview(preview);
