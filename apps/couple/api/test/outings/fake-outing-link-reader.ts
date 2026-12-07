import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    OutingsException,
    OutingLinkReader,
    type OutingLinkPreview,
} from '@cocooning/couple-server-business-logic/outings';

const NOTHING_FOUND: OutingLinkPreview = {
    name: null,
    imageUrl: null,
    address: null,
    countryCode: null,
    priceRange: null,
};

// The web of the specs, by address: no spec reaches a site. An address the spec did not give answers as the real
// adapter does for a private one, OUTING_LINK_FORBIDDEN, or the refusal chosen by refuseWith().
export class FakeOutingLinkReader extends OutingLinkReader {
    private previews: ReadonlyMap<string, OutingLinkPreview> = new Map();
    private images: ReadonlyMap<string, Uint8Array> = new Map();
    private refusals: ReadonlyMap<string, OutingsException> = new Map();
    readAddresses: ReadonlyArray<string> = [];

    reset(): void {
        this.previews = new Map();
        this.images = new Map();
        this.refusals = new Map();
        this.readAddresses = [];
    }

    givenPage(url: string, preview: Partial<OutingLinkPreview>): void {
        this.previews = new Map([
            ...this.previews,
            [url, { ...NOTHING_FOUND, ...preview }],
        ]);
    }

    givenImage(url: string, bytes: Uint8Array): void {
        this.images = new Map([...this.images, [url, bytes]]);
    }

    refuseWith(url: string, refusal: OutingsException): void {
        this.refusals = new Map([...this.refusals, [url, refusal]]);
    }

    override preview(url: string): Promise<OutingLinkPreview> {
        this.readAddresses = [...this.readAddresses, url];
        const preview = this.previews.get(url);
        return preview === undefined
            ? this.refuse(url)
            : Promise.resolve(preview);
    }

    override readImage(url: string): Promise<Uint8Array> {
        this.readAddresses = [...this.readAddresses, url];
        const image = this.images.get(url);
        return image === undefined ? this.refuse(url) : Promise.resolve(image);
    }

    private refuse(url: string): Promise<never> {
        return Promise.reject(
            this.refusals.get(url) ??
                new OutingsException({
                    code: OutingsExceptionCodeEnum.OUTING_LINK_FORBIDDEN,
                    message: 'The address may not be read',
                }),
        );
    }
}
