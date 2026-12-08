// Decision 0071: where an address is, the first place the place search finds for it: its position and its country.
export type PlaceLocation = {
    readonly latitude: number;
    readonly longitude: number;
    readonly countryCode: string | null;
};
