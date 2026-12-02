import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import type { WishForm } from '@cocooning/couple-client-business-logic/wishlist';
import { act, renderHook } from '@testing-library/react';
import {
    A_CREATED_WISH_ID,
    FakeWishSheetGateway,
} from '../gateways/fake/fake-wish-sheet.gateway';
import {
    type WishPhotoChoice,
    WishPhotoChoiceEnum,
    type WishSheetTarget,
    WishSheetModeEnum,
} from '../view-models/wish-sheet.view-model';
import { useWishSave } from './use-wish-save';

const WISH_ID = '01936b2e-7c4a-7000-8000-0000000000d1';
const A_SWEATER: WishForm = {
    title: 'Pull',
    price: 5990,
    size: null,
    shoeSize: null,
    color: null,
    link: 'https://shop.example/pull',
    note: null,
    desireLevel: 'HIGH',
    labelId: null,
};
const PHOTO_SRC = `/api/wishes/${WISH_ID}/photo?v=1`;
const CREATE: WishSheetTarget = { mode: WishSheetModeEnum.CREATE };
const EDIT_WITH_PHOTO: WishSheetTarget = {
    mode: WishSheetModeEnum.EDIT,
    wishId: WISH_ID,
    formInput: {
        title: 'Pull',
        price: '59,90',
        size: '',
        shoeSize: '',
        color: '',
        link: '',
        note: '',
        desireLevel: 'HIGH',
        labelId: null,
    },
    photoSrc: PHOTO_SRC,
};
const IMAGE = 'https://shop.example/pull.jpg';
const NOT_AN_IMAGE = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Not an image',
    backendCode: 'WISH_PHOTO_INVALID',
};

async function save(
    gateway: FakeWishSheetGateway,
    target: WishSheetTarget,
    choice: WishPhotoChoice,
) {
    const events: string[] = [];
    const { result } = renderHook(() =>
        useWishSave({
            gateway,
            target,
            onSaved: (failure) =>
                events.push(
                    failure === null
                        ? 'saved'
                        : `saved:${failure.step}:${failure.error.backendCode}`,
                ),
            onFailed: (error) => events.push(`failed:${error.code}`),
        }),
    );
    await act(async () => result.current.save(A_SWEATER, choice));
    return events;
}

describe('Feature: saving the wish sheet (R2, R3, R5)', () => {
    it('R3: creates the wish, then keeps the image « Remplir » found', async () => {
        const gateway = new FakeWishSheetGateway();

        const events = await save(gateway, CREATE, {
            kind: WishPhotoChoiceEnum.LINK,
            imageUrl: IMAGE,
        });

        expect(gateway.calls).toEqual([
            'create:Pull',
            `setPhotoFromLink:${A_CREATED_WISH_ID}:${IMAGE}`,
        ]);
        expect(events).toEqual(['saved']);
    });

    it('R3: keeps the wish saved when its image cannot become the photo', async () => {
        const gateway = new FakeWishSheetGateway();
        gateway.givenRefusal('setPhotoFromLink', NOT_AN_IMAGE);

        const events = await save(gateway, CREATE, {
            kind: WishPhotoChoiceEnum.LINK,
            imageUrl: IMAGE,
        });

        expect(events).toEqual(['saved:FROM_LINK:WISH_PHOTO_INVALID']);
    });

    it('R2: sends the photo picked on the phone after the details', async () => {
        const gateway = new FakeWishSheetGateway();
        const file = new File(['x'], 'pull.jpg');

        await save(gateway, EDIT_WITH_PHOTO, {
            kind: WishPhotoChoiceEnum.FILE,
            file,
            previewUrl: 'blob:1',
        });

        expect(gateway.calls).toEqual([
            `edit:${WISH_ID}:Pull`,
            `uploadPhoto:${WISH_ID}:pull.jpg`,
        ]);
    });

    it('R2: removes the photo taken off in the sheet, keeps it otherwise', async () => {
        const removed = new FakeWishSheetGateway();
        const kept = new FakeWishSheetGateway();

        await save(removed, EDIT_WITH_PHOTO, {
            kind: WishPhotoChoiceEnum.NONE,
        });
        await save(kept, EDIT_WITH_PHOTO, {
            kind: WishPhotoChoiceEnum.CURRENT,
            src: PHOTO_SRC,
        });

        expect(removed.calls).toEqual([
            `edit:${WISH_ID}:Pull`,
            `removePhoto:${WISH_ID}`,
        ]);
        expect(kept.calls).toEqual([`edit:${WISH_ID}:Pull`]);
    });

    it('sends no photo when the details are refused', async () => {
        const gateway = new FakeWishSheetGateway();
        gateway.givenRefusal('create', {
            code: ApiErrorCodeEnum.CONFLICT,
            message: 'Conflict',
            backendCode: null,
        });

        const events = await save(gateway, CREATE, {
            kind: WishPhotoChoiceEnum.LINK,
            imageUrl: IMAGE,
        });

        expect(gateway.calls).toEqual(['create:Pull']);
        expect(events).toEqual(['failed:CONFLICT']);
    });
});
