import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsException } from '../../../domain/exceptions/outings.exception';
import { OutingLinkReader } from '../../../domain/ports/outing-link-reader';
import type { OutingLinkPreview } from '../../../domain/value-objects/outing-link-preview';

const NOTHING_FOUND: OutingLinkPreview = {
    name: null,
    imageUrl: null,
    address: null,
    countryCode: null,
    priceRange: null,
};

// The web of the specs, by address: a page or an image the test gives; any other address answers as a private one.
export class FakeOutingLinkReader extends OutingLinkReader {
    private previews: ReadonlyMap<string, OutingLinkPreview> = new Map();
    private images: ReadonlyMap<string, Uint8Array> = new Map();
    readAddresses: ReadonlyArray<string> = [];

    givenPage(url: string, preview: Partial<OutingLinkPreview>): void {
        this.previews = new Map([
            ...this.previews,
            [url, { ...NOTHING_FOUND, ...preview }],
        ]);
    }

    givenImage(url: string, bytes: Uint8Array): void {
        this.images = new Map([...this.images, [url, bytes]]);
    }

    override preview(url: string): Promise<OutingLinkPreview> {
        this.readAddresses = [...this.readAddresses, url];
        const preview = this.previews.get(url);
        return preview === undefined ? this.refuse() : Promise.resolve(preview);
    }

    override readImage(url: string): Promise<Uint8Array> {
        this.readAddresses = [...this.readAddresses, url];
        const image = this.images.get(url);
        return image === undefined ? this.refuse() : Promise.resolve(image);
    }

    private refuse(): Promise<never> {
        return Promise.reject(
            new OutingsException({
                code: OutingsExceptionCodeEnum.OUTING_LINK_FORBIDDEN,
                message: 'The address may not be read',
            }),
        );
    }
}
