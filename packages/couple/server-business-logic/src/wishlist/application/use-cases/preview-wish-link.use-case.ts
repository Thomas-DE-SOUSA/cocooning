import type { WishLinkReader } from '../../domain/ports/wish-link-reader';
import {
    type WishLinkPreviewView,
    toWishLinkPreviewView,
} from '../mappers/wish-link-preview-view.mapper';

export type PreviewWishLinkCommand = {
    readonly url: string;
};

// R3: « Remplir » reads the page of the link and saves nothing; the author validates or changes the card.
// No context: nothing of the couple is read or written (the route still needs a formed couple).
export class PreviewWishLinkUseCase {
    constructor(private readonly wishLinkReader: WishLinkReader) {}

    async execute(
        command: PreviewWishLinkCommand,
    ): Promise<WishLinkPreviewView> {
        return toWishLinkPreviewView(
            await this.wishLinkReader.preview(command.url),
        );
    }
}
