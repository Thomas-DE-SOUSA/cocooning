import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { WISH_LABEL_MAX_COUNT } from '@cocooning/couple-shared-kernel/limits';
import { WishLabelCreatedEvent } from '../../domain/events/wish-label-created.event';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_STRANGER,
    COUPLE_ID,
    FIRST_ID,
    NOW,
    PARTNER_A,
} from '../../__tests__/fixtures/wishlist-test.data';

const ROSE = LabelColorEnum.ROSE;

describe('Feature: create a wish label (R6)', () => {
    let ctx: WishlistTestContext;

    beforeEach(() => {
        ctx = new WishlistTestContext();
    });
    afterEach(() => WishId.resetForTests());

    const create = (name = ' Soirée ', context = AS_A) =>
        ctx.createWishLabelUseCase().execute(context, { name, color: ROSE });

    const givenLabels = (count: number, context = AS_A) =>
        Array.from({ length: count }, (_, index) =>
            ctx.givenLabelOf(context, `Étiquette ${index}`),
        );

    describe('Scenario: a partner adds a label to the couple', () => {
        it('returns the label, its name trimmed', async () => {
            await expect(create()).resolves.toEqual({
                wishLabelId: FIRST_ID,
                name: 'Soirée',
                color: ROSE,
                updatedAt: NOW,
            });
        });

        it('stores it in its couple, at version 1, its creator as owner', async () => {
            await create();
            expect(ctx.wishLabelRepository.storedSnapshots).toEqual([
                {
                    id: FIRST_ID,
                    coupleId: COUPLE_ID,
                    ownerId: PARTNER_A,
                    name: 'Soirée',
                    color: ROSE,
                    version: 1,
                    metadata: {
                        createdAt: NOW.toISOString(),
                        updatedAt: NOW.toISOString(),
                        deletedAt: null,
                    },
                },
            ]);
        });

        it('persists then publishes one created event, without the name', async () => {
            await create();
            const expected = {
                eventId: '00000000-0000-7000-8000-000000000002',
                eventName: WishLabelCreatedEvent.EVENT_NAME,
                aggregateId: FIRST_ID,
                context: AS_A,
                data: { ownerId: PARTNER_A, color: ROSE },
                occurredAt: NOW,
            };
            expect(ctx.wishLabelRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
            expect(JSON.stringify(ctx.eventPublisher.published)).not.toContain(
                'Soirée',
            );
        });
    });

    describe('Scenario: R6, the couple has WISH_LABEL_MAX_COUNT labels', () => {
        it('accepts the last one allowed', async () => {
            givenLabels(WISH_LABEL_MAX_COUNT - 1);
            await create();
            expect(ctx.wishLabelRepository.storedSnapshots).toHaveLength(
                WISH_LABEL_MAX_COUNT,
            );
        });

        it('refuses one more and stores nothing', async () => {
            givenLabels(WISH_LABEL_MAX_COUNT);
            await expect(create()).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_LABEL_LIMIT_REACHED,
                context: { max: WISH_LABEL_MAX_COUNT },
            });
            expect(ctx.wishLabelRepository.storedSnapshots).toHaveLength(
                WISH_LABEL_MAX_COUNT,
            );
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it('counts neither the deleted labels nor those of another couple', async () => {
            givenLabels(WISH_LABEL_MAX_COUNT, AS_STRANGER);
            const [deleted] = givenLabels(WISH_LABEL_MAX_COUNT);
            await ctx.deleteWishLabelUseCase().execute(AS_A, {
                wishLabelId: deleted?.id.getValue() ?? '',
            });
            await expect(create()).resolves.toMatchObject({ name: 'Soirée' });
        });
    });

    describe('Scenario: R6, a name that breaks the rule', () => {
        it.each([
            ['an empty name', '  '],
            ['a name too long', 'a'.repeat(31)],
        ])('refuses %s and stores nothing', async (_label, name) => {
            await expect(create(name)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_LABEL_NAME_INVALID,
            });
            expect(ctx.wishLabelRepository.storedSnapshots).toEqual([]);
            expect(ctx.eventPublisher.published).toEqual([]);
        });
    });

    describe('Scenario: the in-process publication fails', () => {
        it('keeps the label and its domain event, and logs one warning', async () => {
            ctx.eventPublisher.failWith(new Error('bus down'));
            await create();
            expect(ctx.wishLabelRepository.storedSnapshots).toHaveLength(1);
            expect(ctx.wishLabelRepository.persistedEvents).toHaveLength(1);
            expect(ctx.logger.entries.map(({ level }) => level)).toEqual([
                'warn',
            ]);
        });
    });
});
