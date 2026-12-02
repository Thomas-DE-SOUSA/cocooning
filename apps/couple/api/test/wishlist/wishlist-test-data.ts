import {
    type WishClaimResponse,
    WishClaimResponseSchema,
    type WishLabelResponse,
    WishLabelResponseSchema,
    type WishResponse,
    WishResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import type {
    TestAccount,
    TestCouple,
} from '@cocooning/couple-e2e-shared/fixtures';
import type { TestResponse } from '../shared/app/test-client';

export const NOW = new Date('2026-12-02T10:00:00.000Z');
export const COUPLE_ID = '01936b2e-7c4a-7000-8000-0000000000f1';
export const OTHER_COUPLE_ID = '01936b2e-7c4a-7000-8000-0000000000f2';
export const PARTNER_A = '01936b2e-7c4a-7000-8000-00000000000a';
export const PARTNER_B = '01936b2e-7c4a-7000-8000-00000000000b';
export const STRANGER = '01936b2e-7c4a-7000-8000-00000000000c';
export const ALONE = '01936b2e-7c4a-7000-8000-00000000000d';
export const PARTNERS = [PARTNER_A, PARTNER_B, STRANGER, ALONE] as const;
export const UNKNOWN_WISH_ID = '01936b2e-7c4a-7000-8000-0000000000ff';

export type WishBody = {
    readonly title: string;
    readonly priceCents: number | null;
    readonly size: string | null;
    readonly shoeSize: string | null;
    readonly color: string | null;
    readonly link: string | null;
    readonly note: string | null;
    readonly desireLevel: string;
    readonly labelId: string | null;
};

// A wish with every detail: the body most specs send.
export const SNEAKERS: WishBody = {
    title: 'Baskets',
    priceCents: 12_990,
    size: 'M',
    shoeSize: '39',
    color: 'Blanc',
    link: 'https://boutique.example/baskets',
    note: 'Celles à semelle épaisse',
    desireLevel: 'HIGH',
    labelId: null,
};

// A wish with its title only.
export const SCARF: WishBody = {
    title: 'Écharpe',
    priceCents: null,
    size: null,
    shoeSize: null,
    color: null,
    link: null,
    note: null,
    desireLevel: 'MEDIUM',
    labelId: null,
};

export type WishLabelBody = {
    readonly name: string;
    readonly color: string;
};

export const CLOTHES: WishLabelBody = { name: 'Vêtements', color: 'SAGE' };

// The guard loads the account of every session (decision 0034); the wishlist never signs in, so the hash is never checked.
export const partnerAccount = (userId: string): TestAccount => ({
    accountId: userId,
    emailAddress: `${userId}@cocooning.test`,
    passwordHash: 'never-checked-by-wishlist',
    sessionVersion: 1,
    createdAt: NOW,
    deletedAt: null,
});

// A and B form the couple of the wishes, the stranger another one; ALONE has no couple.
const pairedCouple = (
    coupleId: string,
    partnerUserIds: string[],
): TestCouple => ({
    coupleId,
    partnerUserIds,
    pairingStatus: 'PAIRED',
    invitationCode: null,
    invitationCodeExpiresAt: null,
    createdAt: NOW,
});
export const COUPLES = [
    pairedCouple(COUPLE_ID, [PARTNER_A, PARTNER_B]),
    pairedCouple(OTHER_COUPLE_ID, [STRANGER]),
];

export const refusal = (status: number, code: string, message: string) => ({
    status,
    body: { status, code, message, context: null },
});

export const wishOf = (response: TestResponse): WishResponse =>
    WishResponseSchema.parse(response.body);

export const wishClaimOf = (response: TestResponse): WishClaimResponse =>
    WishClaimResponseSchema.parse(response.body);

export const wishLabelOf = (response: TestResponse): WishLabelResponse =>
    WishLabelResponseSchema.parse(response.body);

// The body of a wish of A, read by its author, as created from SNEAKERS at NOW.
export const sneakersOfA = (wishId: string) => ({
    wishId,
    ownerId: PARTNER_A,
    isOwner: true,
    ...SNEAKERS,
    status: 'AVAILABLE',
    claimedByMe: false,
    updatedAt: NOW.toISOString(),
});
