import {
    type OutingLabelResponse,
    OutingLabelResponseSchema,
    type OutingResponse,
    OutingResponseSchema,
} from '@cocooning/couple-contract/outings';
import type {
    TestAccount,
    TestCouple,
} from '@cocooning/couple-e2e-shared/fixtures';
import type { TestFileResponse, TestResponse } from '../shared/app/test-client';

export const NOW = new Date('2026-12-07T10:00:00.000Z');
export const TODAY = '2026-12-07';
export const COUPLE_ID = '01936b2e-7c4a-7000-8000-0000000000f1';
export const OTHER_COUPLE_ID = '01936b2e-7c4a-7000-8000-0000000000f2';
export const PARTNER_A = '01936b2e-7c4a-7000-8000-00000000000a';
export const PARTNER_B = '01936b2e-7c4a-7000-8000-00000000000b';
export const STRANGER = '01936b2e-7c4a-7000-8000-00000000000c';
export const ALONE = '01936b2e-7c4a-7000-8000-00000000000d';
export const PARTNERS = [PARTNER_A, PARTNER_B, STRANGER, ALONE] as const;
export const UNKNOWN_ID = '01936b2e-7c4a-7000-8000-0000000000ff';

export type OutingBody = {
    readonly name: string;
    readonly labelId: string;
    readonly address: string | null;
    readonly countryCode: string | null;
    readonly priceRange: string | null;
    readonly fixedPriceCents: number | null;
    readonly cuisine: string | null;
    readonly link: string | null;
    readonly note: string | null;
    readonly latitude: number | null;
    readonly longitude: number | null;
};

export type CreateOutingBody = OutingBody & { readonly visibility: string };

// A restaurant with every detail, under the label given by the spec.
export const daMimmo = (labelId: string): OutingBody => ({
    name: 'Da Mimmo',
    labelId,
    address: '39 Boulevard de Magenta, 75010 Paris',
    countryCode: null,
    priceRange: 'MEDIUM',
    fixedPriceCents: 2_500,
    cuisine: 'Italienne',
    link: 'https://damimmo.example/',
    note: 'La burrata',
    latitude: null,
    longitude: null,
});

// A date with its name only.
export const aWalk = (labelId: string): OutingBody => ({
    name: 'Canal Saint-Martin',
    labelId,
    address: null,
    countryCode: null,
    priceRange: null,
    fixedPriceCents: null,
    cuisine: null,
    link: null,
    note: null,
    latitude: null,
    longitude: null,
});

export type OutingLabelBody = {
    readonly name: string;
    readonly color: string;
};

export const CONCERT: OutingLabelBody = { name: 'Concert', color: 'OCHRE' };

// The guard loads the account of every session (decision 0034); the dates never sign in, so the hash is never checked.
export const partnerAccount = (userId: string): TestAccount => ({
    accountId: userId,
    emailAddress: `${userId}@cocooning.test`,
    passwordHash: 'never-checked-by-outings',
    sessionVersion: 1,
    createdAt: NOW,
    deletedAt: null,
});

// A and B form the couple of the dates, the stranger another one; ALONE has no couple.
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

export const refusal = (
    status: number,
    code: string,
    message: string,
    context: Readonly<Record<string, number>> | null = null,
) => ({
    status,
    body: { status, code, message, context },
});

export const outingOf = (response: TestResponse): OutingResponse =>
    OutingResponseSchema.parse(response.body);

export const outingLabelOf = (response: TestResponse): OutingLabelResponse =>
    OutingLabelResponseSchema.parse(response.body);

export const itemsOf = (
    response: TestResponse,
): ReadonlyArray<OutingResponse> =>
    (response.body as { items: OutingResponse[] }).items;

export const MILLISECONDS_PER_MINUTE = 60_000;

// The first bytes of a JPEG and a PNG, enough to be told apart; a GIF is not a photo of the app.
export const JPEG_PHOTO = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
export const PNG_PHOTO = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3,
]);
export const GIF_IMAGE = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);

export const photoFileKeyOf = (photoId: string | null): string =>
    `${COUPLE_ID}/outing-photos/${photoId}`;

// The JSON refusal of a file route, read from its bytes.
export const fileRefusalOf = (response: TestFileResponse) => ({
    status: response.status,
    body: JSON.parse(new TextDecoder().decode(response.bytes)) as unknown,
});

export const PLACE_PAGE = 'https://damimmo.example/';
export const PLACE_IMAGE = 'https://damimmo.example/salle.jpg';
