import type {
    WishClaimListResponse,
    WishClaimResponse,
    WishLinkPreviewResponse,
    WishListResponse,
    WishResponse,
} from '@cocooning/couple-contract/wishlist';
import {
    InstantPhotoContentTypeEnum,
    WishDesireLevelEnum,
    WishStatusEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { A_WISH_LABEL } from './fake-wish-labels.gateway';
import type { WishPhotoFile } from '../wishlist/domain/models/wish-photo-file';
import type { WishPhotoUpload } from '../wishlist/domain/models/wish-photo-upload';

const JPEG_BYTES = [0xff, 0xd8, 0xff, 0xe0];

export const A_WISH: WishResponse = {
    wishId: '01936b2e-7c4a-7000-8000-0000000000d1',
    ownerId: '01936b2e-7c4a-7000-8000-0000000000a1',
    isOwner: true,
    title: 'Pull en laine',
    priceCents: 5990,
    size: 'M',
    shoeSize: null,
    color: 'Bleu',
    link: 'https://shop.example/pull',
    note: null,
    desireLevel: WishDesireLevelEnum.HIGH,
    labelId: A_WISH_LABEL.wishLabelId,
    status: WishStatusEnum.AVAILABLE,
    claimedByMe: false,
    photoId: '01936b2e-7c4a-7000-8000-0000000000e1',
    updatedAt: '2026-12-02T09:00:00.000Z',
};

export const A_PARTNER_WISH: WishResponse = {
    ...A_WISH,
    wishId: '01936b2e-7c4a-7000-8000-0000000000d2',
    ownerId: '01936b2e-7c4a-7000-8000-0000000000a2',
    isOwner: false,
    title: 'Baskets',
    priceCents: null,
    shoeSize: '38',
    desireLevel: WishDesireLevelEnum.LOW,
    labelId: null,
    claimedByMe: true,
    photoId: null,
};

export const A_WISH_LIST: WishListResponse = { items: [A_WISH] };

export const A_PARTNER_WISH_LIST: WishListResponse = {
    items: [A_PARTNER_WISH],
};

export const A_WISH_CLAIM: WishClaimResponse = {
    ...A_PARTNER_WISH,
    priceCents: 4500,
    wishClaimId: '01936b2e-7c4a-7000-8000-0000000000f1',
    purchased: false,
};

export const A_WISH_CLAIM_LIST: WishClaimListResponse = {
    items: [A_WISH_CLAIM],
};

export const A_WISH_LINK_PREVIEW: WishLinkPreviewResponse = {
    title: 'Pull en laine',
    imageUrl: 'https://shop.example/pull.jpg',
    priceCents: 5990,
};

export const A_WISH_PHOTO_UPLOAD: WishPhotoUpload = {
    bytes: new Uint8Array(JPEG_BYTES),
    contentType: InstantPhotoContentTypeEnum.JPEG,
    fileName: 'pull.jpg',
};

export const A_WISH_PHOTO_FILE: WishPhotoFile = {
    bytes: new Uint8Array(JPEG_BYTES),
    contentType: InstantPhotoContentTypeEnum.JPEG,
};
