/**
 * @jest-environment node
 */
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { WISH_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/wishlist';
import { ok } from '@cocooning/shared-kernel/utils';
import { presentNewWish } from '../../presenters/wish-form.presenter';
import {
    ServerActionWishSheetGateway,
    type WishSheetActions,
} from './server-action-wish-sheet.gateway';

const WISH_ID = '01936b2e-7c4a-7000-8000-0000000000d1';
const rejects = () => Promise.reject(new TypeError('Failed to fetch'));
const REJECTING: WishSheetActions = {
    create: rejects,
    edit: rejects,
    uploadPhoto: rejects,
    setPhotoFromLink: rejects,
    removePhoto: rejects,
    previewLink: rejects,
    createLabel: rejects,
};

describe('Feature: the writes of the wish sheet through the server actions', () => {
    it('gives back the id of the new wish, for its photo', async () => {
        const gateway = new ServerActionWishSheetGateway({
            ...REJECTING,
            create: () => Promise.resolve(ok({ wishId: WISH_ID })),
        });

        expect(await gateway.create(presentNewWish())).toEqual(ok(WISH_ID));
    });

    it('sends the photo in a FormData, under the field the API reads', async () => {
        const sent: unknown[] = [];
        const gateway = new ServerActionWishSheetGateway({
            ...REJECTING,
            uploadPhoto: (wishId, form) => {
                sent.push(wishId, form.get(WISH_PHOTO_FORM_FIELD));
                return Promise.resolve(ok(null));
            },
        });
        const photo = new File(['x'], 'pull.jpg', { type: 'image/jpeg' });

        expect((await gateway.uploadPhoto(WISH_ID, photo)).success).toBe(true);
        expect(sent[0]).toBe(WISH_ID);
        expect((sent[1] as File).name).toBe('pull.jpg');
    });

    it.each([
        [
            'create',
            (gateway: ServerActionWishSheetGateway) =>
                gateway.create(presentNewWish()),
        ],
        [
            'edit',
            (gateway: ServerActionWishSheetGateway) =>
                gateway.edit(WISH_ID, presentNewWish()),
        ],
        [
            'previewLink',
            (gateway: ServerActionWishSheetGateway) =>
                gateway.previewLink('https://shop.example'),
        ],
        [
            'removePhoto',
            (gateway: ServerActionWishSheetGateway) =>
                gateway.removePhoto(WISH_ID),
        ],
        [
            'createLabel',
            (gateway: ServerActionWishSheetGateway) =>
                gateway.createLabel({ name: 'Déco', color: 'OCHRE' }),
        ],
    ])(
        'gives a network error instead of rejecting for %s',
        async (_label, send) => {
            const result = await send(
                new ServerActionWishSheetGateway(REJECTING),
            );

            expect(result.success ? null : result.error.code).toBe(
                ApiErrorCodeEnum.NETWORK_ERROR,
            );
        },
    );
});
