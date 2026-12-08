import { type GeoPoint, toGeoPoint } from './geo-point';

// R17: where « Autour de moi » stands; the web app reads the phone's position and never sends it.
export const AroundMeStatusEnum = {
    NOT_ASKED: 'NOT_ASKED',
    ASKING: 'ASKING',
    GRANTED: 'GRANTED',
    REFUSED: 'REFUSED',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

export type AroundMeState =
    | { readonly status: typeof AroundMeStatusEnum.NOT_ASKED }
    | { readonly status: typeof AroundMeStatusEnum.ASKING }
    | {
          readonly status: typeof AroundMeStatusEnum.GRANTED;
          readonly position: GeoPoint;
      }
    | { readonly status: typeof AroundMeStatusEnum.REFUSED }
    | { readonly status: typeof AroundMeStatusEnum.UNAVAILABLE };

export const AROUND_ME_NOT_ASKED: AroundMeState = {
    status: AroundMeStatusEnum.NOT_ASKED,
};

export const AROUND_ME_ASKING: AroundMeState = {
    status: AroundMeStatusEnum.ASKING,
};

// The phone said no: the screen tells how to allow it in the settings, the list and the map stay as they are.
export const AROUND_ME_REFUSED: AroundMeState = {
    status: AroundMeStatusEnum.REFUSED,
};

// The position the phone gives is kept only when it is real degrees; otherwise it could not be read.
export const toAroundMeState = (
    latitude: number,
    longitude: number,
): AroundMeState => {
    const position = toGeoPoint(latitude, longitude);
    return position === null
        ? { status: AroundMeStatusEnum.UNAVAILABLE }
        : { status: AroundMeStatusEnum.GRANTED, position };
};

// R16: the position to sort the list by, only once the phone gave it.
export const aroundMePositionOf = (state: AroundMeState): GeoPoint | null =>
    state.status === AroundMeStatusEnum.GRANTED ? state.position : null;
