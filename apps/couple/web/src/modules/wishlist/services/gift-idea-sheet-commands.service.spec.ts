import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_GIFT_IDEA,
    FakeGiftIdeasGateway,
} from '@cocooning/couple-client-business-logic/testing';
import {
    CreateGiftIdeaUseCase,
    EditGiftIdeaUseCase,
} from '@cocooning/couple-client-business-logic/wishlist';
import { ok } from '@cocooning/shared-kernel/utils';
import {
    createGiftIdea,
    editGiftIdea,
} from './gift-idea-sheet-commands.service';

const t = (key: string) => key;
const A_SCARF = {
    title: ' Écharpe ',
    price: '89',
    size: '',
    shoeSize: '',
    color: 'Rouge',
    link: '',
    note: '',
    desireLevel: 'HIGH',
    labelId: null,
};

const codeOf = (result: { success: boolean; error?: { code: string } }) =>
    result.success ? null : result.error?.code;

describe('Feature: the writes of the idea sheet sent by the server actions (R14, R16)', () => {
    let ideas: FakeGiftIdeasGateway;

    beforeEach(() => {
        ideas = new FakeGiftIdeasGateway();
    });

    it('creates the idea read again by its schema, price in cents and no label, and gives back its id', async () => {
        const result = await createGiftIdea(A_SCARF, {
            t,
            createGiftIdea: new CreateGiftIdeaUseCase(ideas),
        });

        expect(result).toEqual(ok({ giftIdeaId: A_GIFT_IDEA.giftIdeaId }));
        expect(ideas.calls).toEqual([
            {
                operation: 'create',
                request: {
                    title: 'Écharpe',
                    priceCents: 8900,
                    size: null,
                    shoeSize: null,
                    color: 'Rouge',
                    link: null,
                    note: null,
                    desireLevel: 'HIGH',
                },
            },
        ]);
    });

    it('edits my idea by its id', async () => {
        const result = await editGiftIdea(A_GIFT_IDEA.giftIdeaId, A_SCARF, {
            t,
            editGiftIdea: new EditGiftIdeaUseCase(ideas),
        });

        expect(result).toEqual(ok(null));
        expect(ideas.calls).toEqual([
            expect.objectContaining({
                operation: 'edit',
                giftIdeaId: A_GIFT_IDEA.giftIdeaId,
            }),
        ]);
    });

    it('refuses a form the schema refuses, or an id that is no idea id, without calling the API', async () => {
        const context = { t, editGiftIdea: new EditGiftIdeaUseCase(ideas) };

        expect(
            codeOf(
                await createGiftIdea(
                    { ...A_SCARF, title: ' ' },
                    { t, createGiftIdea: new CreateGiftIdeaUseCase(ideas) },
                ),
            ),
        ).toBe(ApiErrorCodeEnum.VALIDATION_ERROR);
        expect(codeOf(await editGiftIdea('../plan', A_SCARF, context))).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(ideas.calls).toEqual([]);
    });
});
