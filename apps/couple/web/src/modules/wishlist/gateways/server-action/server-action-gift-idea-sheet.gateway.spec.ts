/**
 * @jest-environment node
 */
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { WISH_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/wishlist';
import { ok } from '@cocooning/shared-kernel/utils';
import { presentNewWish } from '../../presenters/wish-form.presenter';
import {
    type GiftIdeaSheetActions,
    ServerActionGiftIdeaSheetGateway,
} from './server-action-gift-idea-sheet.gateway';

const GIFT_IDEA_ID = '01936b2e-7c4a-7000-8000-0000000000c1';
const rejects = () => Promise.reject(new TypeError('Failed to fetch'));
const REJECTING: GiftIdeaSheetActions = {
    create: rejects,
    edit: rejects,
    uploadPhoto: rejects,
    setPhotoFromLink: rejects,
    removePhoto: rejects,
    previewLink: rejects,
};

describe('Feature: the writes of the idea sheet through the server actions (R14)', () => {
    it('gives back the id of the new idea, for its photo', async () => {
        const gateway = new ServerActionGiftIdeaSheetGateway({
            ...REJECTING,
            create: () => Promise.resolve(ok({ giftIdeaId: GIFT_IDEA_ID })),
        });

        expect(await gateway.create(presentNewWish())).toEqual(
            ok(GIFT_IDEA_ID),
        );
    });

    it('sends the photo in a FormData, under the field the API reads', async () => {
        const sent: unknown[] = [];
        const gateway = new ServerActionGiftIdeaSheetGateway({
            ...REJECTING,
            uploadPhoto: (giftIdeaId, form) => {
                sent.push(giftIdeaId, form.get(WISH_PHOTO_FORM_FIELD));
                return Promise.resolve(ok(null));
            },
        });
        const photo = new File(['x'], 'echarpe.jpg', { type: 'image/jpeg' });

        expect((await gateway.uploadPhoto(GIFT_IDEA_ID, photo)).success).toBe(
            true,
        );
        expect(sent[0]).toBe(GIFT_IDEA_ID);
        expect((sent[1] as File).name).toBe('echarpe.jpg');
    });

    it.each([
        [
            'create',
            (gateway: ServerActionGiftIdeaSheetGateway) =>
                gateway.create(presentNewWish()),
        ],
        [
            'edit',
            (gateway: ServerActionGiftIdeaSheetGateway) =>
                gateway.edit(GIFT_IDEA_ID, presentNewWish()),
        ],
        [
            'setPhotoFromLink',
            (gateway: ServerActionGiftIdeaSheetGateway) =>
                gateway.setPhotoFromLink(
                    GIFT_IDEA_ID,
                    'https://shop.example/a.jpg',
                ),
        ],
        [
            'removePhoto',
            (gateway: ServerActionGiftIdeaSheetGateway) =>
                gateway.removePhoto(GIFT_IDEA_ID),
        ],
        [
            'previewLink',
            (gateway: ServerActionGiftIdeaSheetGateway) =>
                gateway.previewLink('https://shop.example'),
        ],
    ])(
        'gives a network error instead of rejecting for %s',
        async (_label, send) => {
            const result = await send(
                new ServerActionGiftIdeaSheetGateway(REJECTING),
            );

            expect(result.success ? null : result.error.code).toBe(
                ApiErrorCodeEnum.NETWORK_ERROR,
            );
        },
    );
});
