import {
    mapBounds,
    toMapPoints,
} from '@cocooning/couple-client-business-logic/outings';
import type {
    OutingMapCard,
    OutingMapPinKind,
    OutingsMapPresentation,
} from '../view-models/outings-map.view-model';

// R15: one pin per date of the view, searched and filtered, that has a position, in its label colour; the box that
// shows them all.
export const presentOutingsMap = (
    cards: readonly OutingMapCard[],
    kind: OutingMapPinKind,
): OutingsMapPresentation => {
    const colors = new Map(
        cards.map((card) => [card.outingId, card.label?.color ?? null]),
    );
    const points = toMapPoints(cards);
    return {
        pins: points.map((point) => ({
            ...point,
            color: colors.get(point.outingId) ?? null,
            kind,
        })),
        bounds: mapBounds(points),
    };
};
