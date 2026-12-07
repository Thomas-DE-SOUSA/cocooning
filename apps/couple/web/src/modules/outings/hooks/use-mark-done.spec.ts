import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { act, renderHook } from '@testing-library/react';
import {
    A_NEW_MEMORY_ID,
    FakeOutingCommandGateway,
} from '../gateways/fake/fake-outing-command.gateway';
import {
    type OutingPhotoChoice,
    OutingPhotoChoiceEnum,
} from '../view-models/outing-sheet.view-model';
import { useMarkDone } from './use-mark-done';

const OUTING_ID = '01936b2e-7c4a-7000-8000-000000000b11';

async function markDone(
    gateway: FakeOutingCommandGateway,
    choice: OutingPhotoChoice,
) {
    const events: string[] = [];
    const { result } = renderHook(() =>
        useMarkDone({
            gateway,
            outingId: OUTING_ID,
            knownMemoryIds: [],
            onDone: (photoError) =>
                events.push(
                    photoError === null ? 'done' : `done:${photoError.code}`,
                ),
            onFailed: (error) => events.push(`failed:${error.code}`),
        }),
    );
    await act(async () =>
        result.current.save({ day: '2026-12-06', note: null }, choice),
    );
    return events;
}

describe("Feature: « On l'a fait » (R12)", () => {
    it('adds the memory, then sends its photo', async () => {
        const gateway = new FakeOutingCommandGateway();
        const file = new File(['x'], 'soir.jpg');

        const events = await markDone(gateway, {
            kind: OutingPhotoChoiceEnum.FILE,
            file,
            previewUrl: 'blob:1',
        });

        expect(gateway.calls).toEqual([
            `markDone:${OUTING_ID}:2026-12-06:`,
            `uploadMemoryPhoto:${OUTING_ID}:${A_NEW_MEMORY_ID}:soir.jpg`,
        ]);
        expect(events).toEqual(['done']);
    });

    it('keeps the date done when its photo is refused', async () => {
        const gateway = new FakeOutingCommandGateway();
        gateway.givenRefusal('uploadMemoryPhoto', {
            code: ApiErrorCodeEnum.VALIDATION_ERROR,
            message: 'Too large',
            backendCode: 'OUTING_PHOTO_TOO_LARGE',
        });

        const events = await markDone(gateway, {
            kind: OutingPhotoChoiceEnum.FILE,
            file: new File(['x'], 'soir.jpg'),
            previewUrl: 'blob:1',
        });

        expect(events).toEqual(['done:VALIDATION_ERROR']);
    });

    it('sends no photo without one, and says a refusal', async () => {
        const gateway = new FakeOutingCommandGateway();
        gateway.givenRefusal('markDone', {
            code: ApiErrorCodeEnum.CONFLICT,
            message: 'Done',
            backendCode: 'OUTING_STATUS_INVALID',
        });

        const events = await markDone(gateway, {
            kind: OutingPhotoChoiceEnum.NONE,
        });

        expect(gateway.calls).toEqual([`markDone:${OUTING_ID}:2026-12-06:`]);
        expect(events).toEqual(['failed:CONFLICT']);
    });
});
