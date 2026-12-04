import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { FakeGiftIdeasGateway } from '../../../testing/fake-gift-ideas.gateway';
import {
    A_GIFT_IDEA,
    A_GIFT_IDEA_LIST,
} from '../../../testing/gift-ideas-fixtures';
import { CreateGiftIdeaUseCase } from './create-gift-idea.use-case';
import { DeleteGiftIdeaUseCase } from './delete-gift-idea.use-case';
import { EditGiftIdeaUseCase } from './edit-gift-idea.use-case';
import { GetGiftIdeaUseCase } from './get-gift-idea.use-case';
import { ListMyGiftIdeasUseCase } from './list-my-gift-ideas.use-case';
import { MarkGiftIdeaPurchasedUseCase } from './mark-gift-idea-purchased.use-case';
import { PlanGiftIdeaUseCase } from './plan-gift-idea.use-case';
import { UnplanGiftIdeaUseCase } from './unplan-gift-idea.use-case';

const GIFT_IDEA_ID = A_GIFT_IDEA.giftIdeaId;
const FORM = {
    title: 'Écharpe',
    price: 4500,
    size: null,
    shoeSize: null,
    color: 'Rouge',
    link: null,
    note: null,
    desireLevel: 'HIGH' as const,
};
const { price, ...DETAILS } = FORM;
const REQUEST = { ...DETAILS, priceCents: price };
const NOT_PLANNED = {
    code: ApiErrorCodeEnum.CONFLICT,
    message: 'Gift idea status invalid',
    backendCode: 'GIFT_IDEA_STATUS_INVALID',
};

describe('Feature: my gift ideas from the PWA', () => {
    let gateway: FakeGiftIdeasGateway;

    beforeEach(() => {
        gateway = new FakeGiftIdeasGateway();
    });

    describe('Scenario: R13, reading « Mes idées » and one idea', () => {
        it('lists my ideas, then opens one', async () => {
            await expect(
                new ListMyGiftIdeasUseCase(gateway).execute(),
            ).resolves.toEqual(ok(A_GIFT_IDEA_LIST));
            await expect(
                new GetGiftIdeaUseCase(gateway).execute(GIFT_IDEA_ID),
            ).resolves.toEqual(ok(A_GIFT_IDEA));
            expect(gateway.calls).toEqual([
                { operation: 'listMine' },
                { operation: 'get', giftIdeaId: GIFT_IDEA_ID },
            ]);
        });
    });

    describe('Scenario: R14, R16, the author writes her idea', () => {
        it('creates and edits with the price in cents, without label', async () => {
            await new CreateGiftIdeaUseCase(gateway).execute(FORM);
            await new EditGiftIdeaUseCase(gateway).execute(GIFT_IDEA_ID, FORM);
            expect(gateway.calls).toEqual([
                { operation: 'create', request: REQUEST },
                {
                    operation: 'edit',
                    giftIdeaId: GIFT_IDEA_ID,
                    request: REQUEST,
                },
            ]);
        });

        it('deletes from an answer without body', async () => {
            await expect(
                new DeleteGiftIdeaUseCase(gateway).execute(GIFT_IDEA_ID),
            ).resolves.toEqual(ok(null));
        });
    });

    describe('Scenario: R15, « Je vais l’offrir » and « Acheté »', () => {
        it('plans, ticks « Acheté », then unplans', async () => {
            await expect(
                new PlanGiftIdeaUseCase(gateway).execute(GIFT_IDEA_ID),
            ).resolves.toEqual(ok({ ...A_GIFT_IDEA, planned: true }));
            await new MarkGiftIdeaPurchasedUseCase(gateway).execute(
                GIFT_IDEA_ID,
                true,
            );
            await expect(
                new UnplanGiftIdeaUseCase(gateway).execute(GIFT_IDEA_ID),
            ).resolves.toEqual(ok(null));
            expect(gateway.calls).toEqual([
                { operation: 'plan', giftIdeaId: GIFT_IDEA_ID },
                {
                    operation: 'markPurchased',
                    giftIdeaId: GIFT_IDEA_ID,
                    request: { purchased: true },
                },
                { operation: 'unplan', giftIdeaId: GIFT_IDEA_ID },
            ]);
        });

        it('returns the refusal of the API unchanged', async () => {
            gateway.givenRefusal(NOT_PLANNED);
            await expect(
                new MarkGiftIdeaPurchasedUseCase(gateway).execute(
                    GIFT_IDEA_ID,
                    true,
                ),
            ).resolves.toEqual(fail(NOT_PLANNED));
        });
    });
});
