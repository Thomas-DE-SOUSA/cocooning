import type { OutingResponse } from '@cocooning/couple-contract/outings';
import { outingPositionOf } from './geo-point';

type Mappable = Pick<
    OutingResponse,
    'outingId' | 'name' | 'labelId' | 'latitude' | 'longitude'
>;

export type OutingMapPoint = {
    readonly outingId: string;
    readonly name: string;
    readonly labelId: string | null;
    readonly latitude: number;
    readonly longitude: number;
};

const toMapPoint = (outing: Mappable): OutingMapPoint | null => {
    const position = outingPositionOf(outing);
    if (position === null) return null;
    const { outingId, name, labelId } = outing;
    return { outingId, name, labelId, ...position };
};

// R15: one point per date of the view, already searched and filtered, that has a position; the web app colours it
// by its label.
export const toMapPoints = (
    outings: readonly Mappable[],
): readonly OutingMapPoint[] =>
    outings
        .map(toMapPoint)
        .filter((point): point is OutingMapPoint => point !== null);
