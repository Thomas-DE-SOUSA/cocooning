import {
    type GroceryAisleResponse,
    GroceryAisleResponseSchema,
    type GroceryListResponse,
    GroceryListResponseSchema,
    type GroceryProductResponse,
    GroceryProductResponseSchema,
} from '@cocooning/couple-contract/groceries';
import type {
    TestAccount,
    TestCouple,
} from '@cocooning/couple-e2e-shared/fixtures';
import type { TestResponse } from '../shared/app/test-client';

export const NOW = new Date('2026-12-09T10:00:00.000Z');
export const COUPLE_ID = '01936b2e-7c4a-7000-8000-0000000000e1';
export const OTHER_COUPLE_ID = '01936b2e-7c4a-7000-8000-0000000000e2';
export const PARTNER_A = '01936b2e-7c4a-7000-8000-00000000000a';
export const PARTNER_B = '01936b2e-7c4a-7000-8000-00000000000b';
export const STRANGER = '01936b2e-7c4a-7000-8000-00000000000c';
export const ALONE = '01936b2e-7c4a-7000-8000-00000000000d';
export const STRANGER_PARTNER = '01936b2e-7c4a-7000-8000-00000000000e';
export const PARTNERS = [
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    STRANGER_PARTNER,
    ALONE,
] as const;
export const UNKNOWN_ID = '01936b2e-7c4a-7000-8000-0000000000ff';
export const MINE = 'MINE';
export const PARTNER = 'PARTNER';

// The guard loads the account of every session (decision 0034); the groceries never sign in.
export const partnerAccount = (userId: string): TestAccount => ({
    accountId: userId,
    emailAddress: `${userId}@cocooning.test`,
    passwordHash: 'never-checked-by-groceries',
    sessionVersion: 1,
    createdAt: NOW,
    deletedAt: null,
});

// A and B form the couple of the groceries, the stranger and his partner another one; ALONE has no couple.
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
    pairedCouple(OTHER_COUPLE_ID, [STRANGER, STRANGER_PARTNER]),
];

export const refusal = (
    status: number,
    code: string,
    message: string,
    context: Readonly<Record<string, number | string>> | null = null,
) => ({
    status,
    body: { status, code, message, context },
});

export const aisleOf = (response: TestResponse): GroceryAisleResponse =>
    GroceryAisleResponseSchema.parse(response.body);

export const productOf = (response: TestResponse): GroceryProductResponse =>
    GroceryProductResponseSchema.parse(response.body);

export const listOf = (response: TestResponse): GroceryListResponse =>
    GroceryListResponseSchema.parse(response.body);

// The products of a list that are missing, by name, aisle after aisle.
export const missingNamesOf = (response: TestResponse): string[] =>
    listOf(response).aisles.flatMap(({ products }) =>
        products.filter(({ missing }) => missing).map(({ name }) => name),
    );
