import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsException } from '@cocooning/couple-server-business-logic/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    ALONE,
    PARTNER_A,
    PARTNER_B,
    PLACE_IMAGE,
    PLACE_PAGE,
    refusal,
} from './outings-test-data';

describe('Feature: « Remplir » reads the page of the link of a date (R6)', () => {
    const outings = new OutingsTestApp();

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(() => outings.reset());

    it('answers 200 with what the page declares, to both partners, and saves nothing', async () => {
        outings.linkReader.givenPage(PLACE_PAGE, {
            name: 'Da Mimmo',
            imageUrl: PLACE_IMAGE,
            address: '39 Boulevard de Magenta, 75010 Paris',
            countryCode: 'FR',
            priceRange: 'MEDIUM',
        });
        const expected = {
            status: 200,
            body: {
                name: 'Da Mimmo',
                imageUrl: PLACE_IMAGE,
                address: '39 Boulevard de Magenta, 75010 Paris',
                countryCode: 'FR',
                priceRange: 'MEDIUM',
            },
        };
        expect(await outings.previewLink(PARTNER_A, PLACE_PAGE)).toEqual(
            expected,
        );
        expect(await outings.previewLink(PARTNER_B, PLACE_PAGE)).toEqual(
            expected,
        );
        expect((await outings.listPlanned(PARTNER_A)).body).toEqual({
            items: [],
        });
    });

    it('refuses an address that leads inside with 422 OUTING_LINK_FORBIDDEN', async () => {
        expect(
            await outings.previewLink(PARTNER_A, 'http://intranet.example/'),
        ).toEqual(
            refusal(
                422,
                OutingsExceptionCodeEnum.OUTING_LINK_FORBIDDEN,
                'The address may not be read',
            ),
        );
    });

    it('answers 422 OUTING_LINK_UNREADABLE for a page that cannot be read', async () => {
        outings.linkReader.refuseWith(
            PLACE_PAGE,
            new OutingsException({
                code: OutingsExceptionCodeEnum.OUTING_LINK_UNREADABLE,
                message: 'The address could not be read',
            }),
        );
        expect(await outings.previewLink(PARTNER_A, PLACE_PAGE)).toEqual(
            refusal(
                422,
                OutingsExceptionCodeEnum.OUTING_LINK_UNREADABLE,
                'The address could not be read',
            ),
        );
    });

    it('refuses an address that is not http(s) with 422, before reading it', async () => {
        const response = await outings.previewLink(
            PARTNER_A,
            'file:///etc/passwd',
        );
        expect(response.status).toBe(422);
        expect(outings.linkReader.readAddresses).toEqual([]);
    });

    it('refuses a partner without a formed couple with 404, before reading it', async () => {
        expect((await outings.previewLink(ALONE, PLACE_PAGE)).status).toBe(404);
        expect(outings.linkReader.readAddresses).toEqual([]);
    });
});
