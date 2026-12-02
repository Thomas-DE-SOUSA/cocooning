import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishLabelEditedEvent } from '../../domain/events/wish-label-edited.event';
import type { WishLabel } from '../../domain/models/wish-label.aggregate';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    MILLISECONDS_PER_HOUR,
    NOW,
    PARTNER_A,
} from '../../__tests__/fixtures/wishlist-test.data';

const EDITED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);
const PLUM = LabelColorEnum.PLUM;

describe('Feature: rename and recolour a wish label (R6)', () => {
    let ctx: WishlistTestContext;
    let label: WishLabel;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        label = ctx.givenLabelOf(AS_A, 'Sport');
        ctx.advanceHours(1);
    });
    afterEach(() => WishId.resetForTests());

    const edit = (
        context: ExecutionContext,
        name = ' Yoga ',
        wishLabelId = label.id.getValue(),
    ) =>
        ctx
            .editWishLabelUseCase()
            .execute(context, { wishLabelId, name, color: PLUM });

    describe('Scenario: the other partner edits a label of the couple', () => {
        it('returns the label with its new name and colour', async () => {
            await expect(edit(AS_B)).resolves.toEqual({
                wishLabelId: label.id.getValue(),
                name: 'Yoga',
                color: PLUM,
                updatedAt: EDITED_AT,
            });
        });

        it('stores it at the next version, still owned by its creator', async () => {
            await edit(AS_B);
            expect(ctx.wishLabelRepository.storedSnapshots).toEqual([
                {
                    id: label.id.getValue(),
                    coupleId: COUPLE_ID,
                    ownerId: PARTNER_A,
                    name: 'Yoga',
                    color: PLUM,
                    version: 2,
                    metadata: {
                        createdAt: NOW.toISOString(),
                        updatedAt: EDITED_AT.toISOString(),
                        deletedAt: null,
                    },
                },
            ]);
        });

        it('persists then publishes one edited event, with the colour only', async () => {
            await edit(AS_B);
            const expected = {
                eventId: '00000000-0000-7000-8000-000000000003',
                eventName: WishLabelEditedEvent.EVENT_NAME,
                aggregateId: label.id.getValue(),
                context: AS_B,
                data: { color: PLUM },
                occurredAt: EDITED_AT,
            };
            expect(ctx.wishLabelRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });
    });

    describe('Scenario: R6, a label the partner cannot reach', () => {
        it('answers not found to another couple, and changes nothing', async () => {
            await expect(edit(AS_STRANGER)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_LABEL_NOT_FOUND,
            });
            expect(ctx.wishLabelRepository.storedSnapshots[0]).toMatchObject({
                name: 'Sport',
                version: 1,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it('answers not found for a deleted label', async () => {
            await ctx
                .deleteWishLabelUseCase()
                .execute(AS_A, { wishLabelId: label.id.getValue() });
            await expect(edit(AS_B)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_LABEL_NOT_FOUND,
            });
        });
    });

    describe('Scenario: R6, an empty name', () => {
        it('refuses it and changes nothing', async () => {
            await expect(edit(AS_B, ' ')).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_LABEL_NAME_INVALID,
            });
            expect(ctx.wishLabelRepository.storedSnapshots[0]).toMatchObject({
                name: 'Sport',
                version: 1,
            });
        });
    });

    describe('Scenario: both partners edit the label at once', () => {
        it('refuses the stale write with WISH_LABEL_VERSION_CONFLICT', async () => {
            const other = await ctx.wishLabelRepository.findById(
                COUPLE_ID,
                label.id.getValue(),
            );
            other?.delete(PARTNER_A, NOW);
            ctx.wishLabelRepository.simulateConcurrentSave(other as WishLabel);
            await expect(edit(AS_B)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_LABEL_VERSION_CONFLICT,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });
    });
});
