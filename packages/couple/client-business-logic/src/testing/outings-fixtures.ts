import type {
    OutingLabelListResponse,
    OutingLabelResponse,
    OutingListResponse,
    OutingResponse,
} from '@cocooning/couple-contract/outings';
import {
    LabelColorEnum,
    OutingAreaKindEnum,
    OutingLabelKindEnum,
    OutingPriceRangeEnum,
    OutingStatusEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';

export const A_RESTAURANT_OUTING_LABEL: OutingLabelResponse = {
    outingLabelId: '01936b2e-7c4a-7000-8000-000000000b01',
    name: 'Restaurant',
    color: LabelColorEnum.ROSE,
    kind: OutingLabelKindEnum.RESTAURANT,
    updatedAt: '2026-12-07T08:00:00.000Z',
};

export const AN_EXPO_OUTING_LABEL: OutingLabelResponse = {
    outingLabelId: '01936b2e-7c4a-7000-8000-000000000b02',
    name: 'Expo',
    color: LabelColorEnum.SLATE,
    kind: OutingLabelKindEnum.CUSTOM,
    updatedAt: '2026-12-07T08:00:00.001Z',
};

export const AN_OUTING_LABEL_LIST: OutingLabelListResponse = {
    items: [A_RESTAURANT_OUTING_LABEL, AN_EXPO_OUTING_LABEL],
};

export const AN_OUTING: OutingResponse = {
    outingId: '01936b2e-7c4a-7000-8000-000000000b11',
    ownerId: '01936b2e-7c4a-7000-8000-0000000000a2',
    isOwner: false,
    name: 'Da Mimmo',
    labelId: A_RESTAURANT_OUTING_LABEL.outingLabelId,
    address: '39 boulevard de Magenta, 75010 Paris',
    countryCode: null,
    area: { kind: OutingAreaKindEnum.PARIS_DISTRICT, district: 10 },
    priceRange: OutingPriceRangeEnum.MEDIUM,
    fixedPriceCents: null,
    cuisine: 'Italien',
    link: 'https://damimmo.example',
    note: 'Réserver le soir',
    latitude: 48.8722,
    longitude: 2.3555,
    photoId: '01936b2e-7c4a-7000-8000-000000000b31',
    visibility: OutingVisibilityEnum.SHARED,
    status: OutingStatusEnum.PLANNED,
    memories: [],
    updatedAt: '2026-12-07T09:00:00.000Z',
};

export const A_PRIVATE_OUTING: OutingResponse = {
    ...AN_OUTING,
    outingId: '01936b2e-7c4a-7000-8000-000000000b12',
    ownerId: '01936b2e-7c4a-7000-8000-0000000000a1',
    isOwner: true,
    name: 'Musée de l’Orangerie',
    labelId: AN_EXPO_OUTING_LABEL.outingLabelId,
    address: 'Jardin des Tuileries, 75001 Paris',
    area: { kind: OutingAreaKindEnum.PARIS_DISTRICT, district: 1 },
    priceRange: OutingPriceRangeEnum.LOW,
    fixedPriceCents: 1250,
    cuisine: null,
    link: null,
    note: null,
    latitude: null,
    longitude: null,
    photoId: null,
    visibility: OutingVisibilityEnum.PRIVATE,
};

export const A_DONE_OUTING: OutingResponse = {
    ...AN_OUTING,
    outingId: '01936b2e-7c4a-7000-8000-000000000b13',
    name: 'Chez Janou',
    status: OutingStatusEnum.DONE,
    memories: [
        {
            outingMemoryId: '01936b2e-7c4a-7000-8000-000000000b21',
            day: '2026-11-07',
            note: 'La mousse au chocolat à volonté !',
            photoId: null,
        },
    ],
};

export const A_PLANNED_OUTING_LIST: OutingListResponse = {
    items: [AN_OUTING, A_PRIVATE_OUTING],
};

export const AN_OUTING_MEMORY_LIST: OutingListResponse = {
    items: [A_DONE_OUTING],
};
