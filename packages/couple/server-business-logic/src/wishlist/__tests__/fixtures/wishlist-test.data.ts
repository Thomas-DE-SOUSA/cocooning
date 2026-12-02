import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { WishDetailsInput } from '../../domain/value-objects/wish-details';

export const NOW = new Date('2026-12-02T10:00:00.000Z');
export const MILLISECONDS_PER_HOUR = 3_600_000;
export const COUPLE_ID = 'c0000000-0000-7000-8000-0000000000c1';
export const OTHER_COUPLE_ID = 'c0000000-0000-7000-8000-0000000000c2';
export const PARTNER_A = 'a0000000-0000-7000-8000-00000000000a';
export const PARTNER_B = 'b0000000-0000-7000-8000-00000000000b';
export const STRANGER = 'd0000000-0000-7000-8000-00000000000d';
export const AS_A: ExecutionContext = {
    coupleId: COUPLE_ID,
    userId: PARTNER_A,
};
export const AS_B: ExecutionContext = {
    coupleId: COUPLE_ID,
    userId: PARTNER_B,
};
export const AS_STRANGER: ExecutionContext = {
    coupleId: OTHER_COUPLE_ID,
    userId: STRANGER,
};
export const FIRST_ID = '00000000-0000-7000-8000-000000000001';
export const SECOND_ID = '00000000-0000-7000-8000-000000000002';
export const THIRD_ID = '00000000-0000-7000-8000-000000000003';

export const idOf = (counter: number): string =>
    `00000000-0000-7000-8000-${String(counter).padStart(12, '0')}`;

// A wish with only its title and level, the default of the given steps.
export const SCARF: WishDetailsInput = {
    title: 'Écharpe en laine',
    priceCents: null,
    size: null,
    shoeSize: null,
    color: null,
    link: null,
    note: null,
    desireLevel: WishDesireLevelEnum.MEDIUM,
    labelId: null,
};

// A wish with every detail filled.
export const SNEAKERS: WishDetailsInput = {
    title: 'Baskets',
    priceCents: 12_990,
    size: 'M',
    shoeSize: '39',
    color: 'Blanc',
    link: 'https://boutique.example/baskets',
    note: 'Celles à semelle épaisse',
    desireLevel: WishDesireLevelEnum.HIGH,
    labelId: null,
};

// The first bytes of a JPEG and of a PNG, enough for the format to be read (R2); a GIF is refused.
export const JPEG_PHOTO = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
export const PNG_PHOTO = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3,
]);
export const GIF_IMAGE = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
export const SHOP_PAGE = 'https://boutique.example/baskets';
export const SHOP_IMAGE = 'https://boutique.example/baskets.jpg';
