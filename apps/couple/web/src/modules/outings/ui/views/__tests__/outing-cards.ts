import {
    A_RESTAURANT_OUTING_LABEL,
    AN_EXPO_OUTING_LABEL,
} from '@cocooning/couple-client-business-logic/testing';
import type { OutingCard } from '../../../view-models/outing-card.view-model';

// Two cards of the view specs: a shared restaurant added by the other, my private expo.
export const DA_MIMMO_CARD: OutingCard = {
    outingId: 'da-mimmo',
    href: '/dates/da-mimmo',
    name: 'Da Mimmo',
    address: '39 bd de Magenta, 75010 Paris',
    cuisine: 'Italien',
    labelId: A_RESTAURANT_OUTING_LABEL.outingLabelId,
    priceRange: 'MEDIUM',
    area: { kind: 'PARIS_DISTRICT', district: 10 },
    isOwner: false,
    latitude: 48.8738,
    longitude: 2.3561,
    areaText: { display: 'PARIS_DISTRICT', district: 10 },
    price: '€€',
    label: A_RESTAURANT_OUTING_LABEL,
    isShared: true,
    photoSrc: null,
};

export const ORANGERIE_CARD: OutingCard = {
    ...DA_MIMMO_CARD,
    outingId: 'orangerie',
    href: '/dates/orangerie',
    name: 'Musée de l’Orangerie',
    cuisine: null,
    labelId: AN_EXPO_OUTING_LABEL.outingLabelId,
    area: { kind: 'PARIS_DISTRICT', district: 1 },
    latitude: 48.8638,
    longitude: 2.3226,
    areaText: { display: 'PARIS_FIRST_DISTRICT', district: 1 },
    isOwner: true,
    price: '€ · 12,50 €',
    label: AN_EXPO_OUTING_LABEL,
    isShared: false,
};
