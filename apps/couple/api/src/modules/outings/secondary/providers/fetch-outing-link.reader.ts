import { Injectable } from '@nestjs/common';
import {
    OutingLinkReader,
    type OutingLinkPreview,
} from '@cocooning/couple-server-business-logic/outings';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import { isBaseException } from '@cocooning/shared-kernel/exceptions';
import type { Logger } from '@cocooning/shared-kernel/ports';
import type { GuardedFetch, GuardedRequest } from '../../../../web-reading';
import { OUTING_LINK_FAILURES } from './outing-link-failures';
import { readOutingLinkPage } from './outing-link-page';

// The head of a page, where its Open Graph tags and most JSON-LD sit; the rest is never read.
export const OUTING_LINK_PAGE_MAX_BYTES = 2 * 1024 * 1024;
const HTML_TYPES = /^(text\/html|application\/xhtml\+xml)/i;

const PAGE: GuardedRequest = {
    accept: 'text/html,application/xhtml+xml',
    maxBytes: OUTING_LINK_PAGE_MAX_BYTES,
    overflow: 'truncate',
};
const IMAGE: GuardedRequest = {
    accept: 'image/avif,image/webp,image/png,image/jpeg,image/*',
    maxBytes: INSTANT_PHOTO_MAX_BYTES,
    overflow: 'refuse',
};

// R6, decision 0069: « Remplir » and the image it found, through the GuardedFetch shared with the wishes. Never logs
// an address nor a page (core.md rule 33): only the operation and the kind of failure.
@Injectable()
export class FetchOutingLinkReader extends OutingLinkReader {
    constructor(
        private readonly guardedFetch: GuardedFetch,
        private readonly logger: Logger,
    ) {
        super();
    }

    override preview(url: string): Promise<OutingLinkPreview> {
        return this.reading('preview', async () => {
            const page = await this.guardedFetch.read(url, PAGE);
            if (!HTML_TYPES.test(page.contentType)) {
                throw OUTING_LINK_FAILURES.unreadable();
            }
            const html = new TextDecoder().decode(page.bytes);
            return readOutingLinkPage(html, page.finalUrl);
        });
    }

    override readImage(url: string): Promise<Uint8Array> {
        return this.reading('readImage', async () => {
            const image = await this.guardedFetch.read(url, IMAGE);
            return image.bytes;
        });
    }

    private async reading<T>(
        operation: string,
        read: () => Promise<T>,
    ): Promise<T> {
        try {
            return await read();
        } catch (error) {
            const code = isBaseException(error) ? error.code : null;
            this.logger.debug('An outing link could not be read', {
                operation,
                code,
                failure: error instanceof Error ? error.name : typeof error,
            });
            if (isBaseException(error)) throw error;
            throw OUTING_LINK_FAILURES.unreadable();
        }
    }
}
