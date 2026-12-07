import type { OutingForm } from '@cocooning/couple-client-business-logic/outings';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { act, renderHook } from '@testing-library/react';
import {
    A_CREATED_OUTING_ID,
    FakeOutingSheetGateway,
} from '../gateways/fake/fake-outing-sheet.gateway';
import {
    type OutingPhotoChoice,
    OutingPhotoChoiceEnum,
    OutingSheetModeEnum,
    type OutingSheetTarget,
} from '../view-models/outing-sheet.view-model';
import { useOutingSave } from './use-outing-save';

const OUTING_ID = '01936b2e-7c4a-7000-8000-000000000b11';
const DA_MIMMO: OutingForm = {
    labelId: '01936b2e-7c4a-7000-8000-000000000b01',
    name: 'Da Mimmo',
    address: null,
    countryCode: null,
    latitude: null,
    longitude: null,
    priceRange: 'MEDIUM',
    fixedPrice: 1250,
    cuisine: 'Italien',
    link: null,
    note: null,
    visibility: 'SHARED',
};
const CREATE: OutingSheetTarget = {
    mode: OutingSheetModeEnum.CREATE,
    formInput: {
        ...DA_MIMMO,
        address: '',
        fixedPrice: '',
        cuisine: '',
        link: '',
        note: '',
    },
};
const editOf = (
    visibility: 'SHARED' | 'PRIVATE',
    photoSrc: string | null,
): OutingSheetTarget => ({
    mode: OutingSheetModeEnum.EDIT,
    outingId: OUTING_ID,
    formInput: CREATE.formInput,
    visibility,
    canMakePrivate: true,
    photoSrc,
});
const KEEP: OutingPhotoChoice = { kind: OutingPhotoChoiceEnum.NONE };
const IMAGE = 'https://damimmo.example/salle.jpg';
const REFUSED = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Not an image',
    backendCode: 'OUTING_PHOTO_INVALID',
};

async function save(
    gateway: FakeOutingSheetGateway,
    target: OutingSheetTarget,
    choice: OutingPhotoChoice,
    form: OutingForm = DA_MIMMO,
) {
    const events: string[] = [];
    const { result } = renderHook(() =>
        useOutingSave({
            gateway,
            target,
            onSaved: (failure) =>
                events.push(
                    failure === null
                        ? 'saved'
                        : `saved:${failure.followUp}:${failure.error.backendCode}`,
                ),
            onFailed: (error) => events.push(`failed:${error.code}`),
        }),
    );
    await act(async () => result.current.save(form, 'RESTAURANT', choice));
    return events;
}

describe('Feature: saving the date sheet (R1 to R6)', () => {
    it('R6: creates the date with the kind of its label, then keeps the image « Remplir » found', async () => {
        const gateway = new FakeOutingSheetGateway();

        const events = await save(gateway, CREATE, {
            kind: OutingPhotoChoiceEnum.LINK,
            imageUrl: IMAGE,
        });

        expect(gateway.calls).toEqual([
            'create:Da Mimmo:RESTAURANT',
            `setPhotoFromLink:${A_CREATED_OUTING_ID}:${IMAGE}`,
        ]);
        expect(events).toEqual(['saved']);
    });

    it('R6: keeps the date saved when its image cannot become the photo', async () => {
        const gateway = new FakeOutingSheetGateway();
        gateway.givenRefusal('setPhotoFromLink', REFUSED);

        const events = await save(gateway, CREATE, {
            kind: OutingPhotoChoiceEnum.LINK,
            imageUrl: IMAGE,
        });

        expect(events).toEqual(['saved:PHOTO:OUTING_PHOTO_INVALID']);
    });

    it('R2: makes the date private after its details when « Rien que pour moi » is chosen', async () => {
        const gateway = new FakeOutingSheetGateway();

        await save(gateway, editOf('SHARED', null), KEEP, {
            ...DA_MIMMO,
            visibility: 'PRIVATE',
        });

        expect(gateway.calls).toEqual([
            `edit:${OUTING_ID}:Da Mimmo:RESTAURANT`,
            `makePrivate:${OUTING_ID}`,
        ]);
    });

    it('R1: shares a private date, and sends nothing more when « Pour qui » did not change', async () => {
        const sharing = new FakeOutingSheetGateway();
        const unchanged = new FakeOutingSheetGateway();

        await save(sharing, editOf('PRIVATE', null), KEEP);
        await save(unchanged, editOf('SHARED', null), KEEP);

        expect(sharing.calls).toContain(`share:${OUTING_ID}`);
        expect(unchanged.calls).toEqual([
            `edit:${OUTING_ID}:Da Mimmo:RESTAURANT`,
        ]);
    });

    it('R2: says the date is saved when making it private is refused', async () => {
        const gateway = new FakeOutingSheetGateway();
        gateway.givenRefusal('makePrivate', {
            code: ApiErrorCodeEnum.FORBIDDEN,
            message: 'Owner only',
            backendCode: 'OUTING_RESERVED_TO_OWNER',
        });

        const events = await save(gateway, editOf('SHARED', null), KEEP, {
            ...DA_MIMMO,
            visibility: 'PRIVATE',
        });

        expect(events).toEqual(['saved:VISIBILITY:OUTING_RESERVED_TO_OWNER']);
    });

    it('R3: removes the photo taken off in the sheet', async () => {
        const gateway = new FakeOutingSheetGateway();

        await save(gateway, editOf('SHARED', '/api/outings/x/photo?v=1'), KEEP);

        expect(gateway.calls).toContain(`removePhoto:${OUTING_ID}`);
    });

    it('stops at the details when they are refused', async () => {
        const gateway = new FakeOutingSheetGateway();
        gateway.givenRefusal('create', {
            code: ApiErrorCodeEnum.VALIDATION_ERROR,
            message: 'Invalid',
            backendCode: 'OUTING_CUISINE_NOT_ALLOWED',
        });

        const events = await save(gateway, CREATE, {
            kind: OutingPhotoChoiceEnum.LINK,
            imageUrl: IMAGE,
        });

        expect(gateway.calls).toEqual(['create:Da Mimmo:RESTAURANT']);
        expect(events).toEqual(['failed:VALIDATION_ERROR']);
    });
});
