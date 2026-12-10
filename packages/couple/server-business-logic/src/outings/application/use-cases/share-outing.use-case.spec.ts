import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { OutingSharedEvent } from '../../domain/events/outing-shared.event';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import type { Outing } from '../../domain/models/outing.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    NOW,
    idOf,
} from '../../__tests__/fixtures/outings-test.data';

describe('Feature: share a private date (R2)', () => {
    let ctx: OutingsTestContext;
    let outing: Outing;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        const [, bar] = ctx.givenStarterLabelsOf(AS_A) as [
            OutingLabel,
            OutingLabel,
        ];
        outing = ctx.givenOutingOf(
            AS_A,
            bar,
            {},
            {
                visibility: OutingVisibilityEnum.PRIVATE,
            },
        );
    });
    afterEach(() => OutingId.resetForTests());

    const share = (context: typeof AS_A) =>
        ctx
            .shareOutingUseCase()
            .execute(context, { outingId: outing.id.getValue() });

    it('moves it to « Nos dates », seen by the partner, with one shared event', async () => {
        await expect(share(AS_A)).resolves.toMatchObject({
            visibility: 'SHARED',
        });
        await expect(
            ctx
                .getOutingUseCase()
                .execute(AS_B, { outingId: outing.id.getValue() }),
        ).resolves.toMatchObject({ isOwner: false });
        const expected = {
            eventId: idOf(13),
            eventName: OutingSharedEvent.EVENT_NAME,
            aggregateId: outing.id.getValue(),
            context: AS_A,
            data: { visibility: 'SHARED', title: 'Da Mimmo' },
            occurredAt: NOW,
        };
        expect(ctx.outingRepository.persistedEvents).toEqual([expected]);
        expect(ctx.eventPublisher.published).toEqual([expected]);
    });

    it('answers not found to the partner, who cannot see it (R1)', async () => {
        await expect(share(AS_B)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
        });
        expect(ctx.eventPublisher.published).toEqual([]);
    });
});
