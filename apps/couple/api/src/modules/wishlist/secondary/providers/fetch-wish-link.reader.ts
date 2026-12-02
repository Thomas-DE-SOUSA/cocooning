import { Injectable } from '@nestjs/common';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    WishlistException,
    WishLinkReader,
    type WishLinkPreview,
} from '@cocooning/couple-server-business-logic/wishlist';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import { isBaseException } from '@cocooning/shared-kernel/exceptions';
import type { Logger } from '@cocooning/shared-kernel/ports';
import type { GuardedFetch, GuardedRequest } from './guarded-fetch';
import { readWishLinkPage } from './wish-link-page';

// The head of a shop page, where its Open Graph tags and most JSON-LD sit; the rest is never read.
export const WISH_LINK_PAGE_MAX_BYTES = 2 * 1024 * 1024;
const HTML_TYPES = /^(text\/html|application\/xhtml\+xml)/i;

const PAGE: GuardedRequest = {
    accept: 'text/html,application/xhtml+xml',
    maxBytes: WISH_LINK_PAGE_MAX_BYTES,
    overflow: 'truncate',
};
const IMAGE: GuardedRequest = {
    accept: 'image/avif,image/webp,image/png,image/jpeg,image/*',
    maxBytes: INSTANT_PHOTO_MAX_BYTES,
    overflow: 'refuse',
};

const unreadable = (): WishlistException =>
    new WishlistException({
        code: WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
        message: 'The address could not be read',
    });

// R3, decision 0061: « Remplir » and the image it found, through GuardedFetch. Never logs an address nor a page
// (core.md rule 33): only the operation and the kind of failure.
@Injectable()
export class FetchWishLinkReader extends WishLinkReader {
    constructor(
        private readonly guardedFetch: GuardedFetch,
        private readonly logger: Logger,
    ) {
        super();
    }

    override preview(url: string): Promise<WishLinkPreview> {
        return this.reading('preview', async () => {
            const page = await this.guardedFetch.read(url, PAGE);
            if (!HTML_TYPES.test(page.contentType)) throw unreadable();
            const html = new TextDecoder().decode(page.bytes);
            return readWishLinkPage(html, page.finalUrl);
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
            this.logger.debug('A wish link could not be read', {
                operation,
                code,
                failure: error instanceof Error ? error.name : typeof error,
            });
            if (isBaseException(error)) throw error;
            throw unreadable();
        }
    }
}
