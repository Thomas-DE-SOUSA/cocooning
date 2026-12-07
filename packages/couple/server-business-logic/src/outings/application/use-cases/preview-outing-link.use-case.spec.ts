import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    OUTING_ADDRESS_MAX_LENGTH,
    OUTING_LINK_MAX_LENGTH,
    OUTING_NAME_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    PLACE_IMAGE,
    PLACE_PAGE,
} from '../../__tests__/fixtures/outings-test.data';

describe('Feature: « Remplir » reads the page of the link of a date (R6)', () => {
    let ctx: OutingsTestContext;

    beforeEach(() => {
        ctx = new OutingsTestContext();
    });
    afterEach(() => OutingId.resetForTests());

    const preview = () =>
        ctx.previewOutingLinkUseCase().execute({ url: PLACE_PAGE });

    it('gives what the page declares, and saves nothing', async () => {
        ctx.linkReader.givenPage(PLACE_PAGE, {
            name: 'Da Mimmo',
            imageUrl: PLACE_IMAGE,
            address: '39 Boulevard de Magenta, 75010 Paris',
            countryCode: 'fr',
            priceRange: 'MEDIUM',
        });
        await expect(preview()).resolves.toEqual({
            name: 'Da Mimmo',
            imageUrl: PLACE_IMAGE,
            address: '39 Boulevard de Magenta, 75010 Paris',
            countryCode: 'FR',
            priceRange: 'MEDIUM',
        });
        expect(ctx.outingRepository.storedSnapshots).toEqual([]);
    });

    it('answers null for what the page does not give', async () => {
        ctx.linkReader.givenPage(PLACE_PAGE, {});
        await expect(preview()).resolves.toEqual({
            name: null,
            imageUrl: null,
            address: null,
            countryCode: null,
            priceRange: null,
        });
    });

    describe('Scenario: R3, R10, only what the date form accepts', () => {
        it('brings the name and the address back to one line, the name cut at OUTING_NAME_MAX_LENGTH', async () => {
            ctx.linkReader.givenPage(PLACE_PAGE, {
                name: ` Da \n ${'a'.repeat(OUTING_NAME_MAX_LENGTH)}`,
                address: ' 39 Boulevard\nde Magenta ',
            });
            const found = await preview();
            expect(found.name).toBe(
                `Da ${'a'.repeat(OUTING_NAME_MAX_LENGTH)}`.slice(
                    0,
                    OUTING_NAME_MAX_LENGTH,
                ),
            );
            expect(found.address).toBe('39 Boulevard de Magenta');
        });

        it.each([
            ['a blank name and address', { name: ' ', address: ' ' }],
            [
                'an address too long',
                { address: 'a'.repeat(OUTING_ADDRESS_MAX_LENGTH + 1) },
            ],
            ['an image that is not http(s)', { imageUrl: 'data:image/png,x' }],
            [
                'an image address too long',
                {
                    imageUrl: `https://a.example/${'a'.repeat(OUTING_LINK_MAX_LENGTH)}`,
                },
            ],
            ['a country that is not two letters', { countryCode: 'France' }],
        ])('leaves out %s', async (_label, page) => {
            ctx.linkReader.givenPage(PLACE_PAGE, page);
            await expect(preview()).resolves.toEqual({
                name: null,
                imageUrl: null,
                address: null,
                countryCode: null,
                priceRange: null,
            });
        });

        it('keeps an address of exactly OUTING_ADDRESS_MAX_LENGTH', async () => {
            const address = 'a'.repeat(OUTING_ADDRESS_MAX_LENGTH);
            ctx.linkReader.givenPage(PLACE_PAGE, { address });
            await expect(preview()).resolves.toMatchObject({ address });
        });
    });

    it('lets the refusal of the reader through', async () => {
        await expect(preview()).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_LINK_FORBIDDEN,
        });
    });
});
