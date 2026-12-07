import type { OutingLinkReader } from '../../domain/ports/outing-link-reader';
import {
    type OutingLinkPreviewView,
    toOutingLinkPreviewView,
} from '../mappers/outing-link-preview-view.mapper';

export type PreviewOutingLinkCommand = {
    readonly url: string;
};

// R6: « Remplir » reads the page of the link and saves nothing; the partner sees and changes the date before saving.
// No context: nothing of the couple is read or written (the route still needs a formed couple).
export class PreviewOutingLinkUseCase {
    constructor(private readonly outingLinkReader: OutingLinkReader) {}

    async execute(
        command: PreviewOutingLinkCommand,
    ): Promise<OutingLinkPreviewView> {
        return toOutingLinkPreviewView(
            await this.outingLinkReader.preview(command.url),
        );
    }
}
