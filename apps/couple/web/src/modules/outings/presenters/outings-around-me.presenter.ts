import {
    type GeoPoint,
    sortOutingsAroundMe,
} from '@cocooning/couple-client-business-logic/outings';
import type { OutingCard } from '../view-models/outing-card.view-model';
import type { OutingsAroundMePresentation } from '../view-models/outings-map.view-model';
import { presentOutingDistance } from './outing-distance.presenter';

// R16: the dates of the view from the nearest, each with its distance, the nearest marked; then « Sans adresse précise ».
export const presentOutingsAroundMe = (
    cards: readonly OutingCard[],
    position: GeoPoint,
): OutingsAroundMePresentation => {
    const { nearby, withoutPosition } = sortOutingsAroundMe(cards, position);
    return {
        nearby: nearby.map(({ outing, distanceInMeters }, index) => ({
            card: outing,
            distance: presentOutingDistance(distanceInMeters),
            isNearest: index === 0,
        })),
        withoutPosition,
    };
};
