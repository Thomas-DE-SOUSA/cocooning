import { AN_EXPO_OUTING_LABEL } from '@cocooning/couple-client-business-logic/testing';
import type { OutingMemoryCard } from '../../../view-models/outing-memory-card.view-model';

// R12, R15: a memory of « Souvenirs » with a position, shown on the map.
export const ORSAY_MEMORY: OutingMemoryCard = {
    outingId: 'orsay',
    href: '/dates/orsay',
    name: 'Musée d’Orsay',
    labelId: AN_EXPO_OUTING_LABEL.outingLabelId,
    latitude: 48.86,
    longitude: 2.3266,
    areaText: { display: 'PARIS_DISTRICT', district: 7 },
    label: AN_EXPO_OUTING_LABEL,
    photoSrc: null,
    isPrivate: false,
    latest: {
        outingMemoryId: 'm',
        day: 'samedi 22 novembre 2026',
        note: 'Une heure devant les Van Gogh',
        photoSrc: null,
    },
};
