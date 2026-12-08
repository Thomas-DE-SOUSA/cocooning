// R17: only the fact that the explanation was read is kept on the phone, never the position.
export const AROUND_ME_EXPLAINED_STORAGE_KEY =
    'cocooning.outings.aroundMeExplained';
export const AROUND_ME_EXPLAINED_VALUE = 'true';

// A position a minute old is good enough to sort the dates; the phone gives up after ten seconds.
export const AROUND_ME_POSITION_OPTIONS: PositionOptions = {
    enableHighAccuracy: false,
    maximumAge: 60_000,
    timeout: 10_000,
};
