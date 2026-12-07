import type {
    OutingLinkPreviewResponse,
    PlaceSuggestionListResponse,
    PlaceSuggestionResponse,
} from '@cocooning/couple-contract/outings';
import {
    InstantPhotoContentTypeEnum,
    OutingPriceRangeEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { OutingPhotoFile } from '../outings/domain/models/outing-photo-file';
import type { OutingPhotoUpload } from '../outings/domain/models/outing-photo-upload';

const JPEG_BYTES = [0xff, 0xd8, 0xff, 0xe0];

export const A_PLACE_SUGGESTION: PlaceSuggestionResponse = {
    name: 'Le Comptoir Général',
    address: '80 quai de Jemmapes',
    postcode: '75010',
    city: 'Paris',
    countryCode: 'FR',
    latitude: 48.8714,
    longitude: 2.3653,
    kind: 'bar',
};

export const A_PLACE_SUGGESTION_LIST: PlaceSuggestionListResponse = {
    items: [A_PLACE_SUGGESTION],
};

export const AN_OUTING_LINK_PREVIEW: OutingLinkPreviewResponse = {
    name: 'Da Mimmo',
    imageUrl: 'https://damimmo.example/salle.jpg',
    address: '39 boulevard de Magenta, 75010 Paris',
    countryCode: 'FR',
    priceRange: OutingPriceRangeEnum.MEDIUM,
};

export const AN_OUTING_PHOTO_UPLOAD: OutingPhotoUpload = {
    bytes: new Uint8Array(JPEG_BYTES),
    contentType: InstantPhotoContentTypeEnum.JPEG,
    fileName: 'terrasse.jpg',
};

export const AN_OUTING_PHOTO_FILE: OutingPhotoFile = {
    bytes: new Uint8Array(JPEG_BYTES),
    contentType: InstantPhotoContentTypeEnum.JPEG,
};
