import type {
    PlaceLocation,
    PlaceSuggestion,
} from '@cocooning/couple-server-business-logic/outings';
import { z } from 'zod';

const PhotonFeatureSchema = z.object({
    properties: z.object({
        name: z.string().optional(),
        housenumber: z.string().optional(),
        street: z.string().optional(),
        postcode: z.string().optional(),
        city: z.string().optional(),
        countrycode: z.string().optional(),
        osm_value: z.string().optional(),
    }),
    geometry: z.object({
        coordinates: z.tuple([z.number(), z.number()]),
    }),
});

// The GeoJSON answered by Photon (https://photon.komoot.io/api/), the fields a date needs.
export const PhotonAnswerSchema = z.object({
    features: z.array(PhotonFeatureSchema),
});

export type PhotonFeature = z.infer<typeof PhotonFeatureSchema>;

const joined = (parts: ReadonlyArray<string | undefined>, separator: string) =>
    parts.filter((part) => part !== undefined && part !== '').join(separator);

const orNull = (value: string | undefined): string | null =>
    value === undefined || value === '' ? null : value;

// « 39 Boulevard de Magenta, 75010 Paris », the address a partner would type, so that the area reads its postcode.
const addressOf = ({ properties }: PhotonFeature): string | null =>
    orNull(
        joined(
            [
                joined([properties.housenumber, properties.street], ' '),
                joined([properties.postcode, properties.city], ' '),
            ],
            ', ',
        ),
    );

// A feature without a name (a house number, a bare street) is no place to go to.
export const placesOf = (
    features: ReadonlyArray<PhotonFeature>,
): ReadonlyArray<PlaceSuggestion> =>
    features.flatMap((feature) => {
        const { properties, geometry } = feature;
        const name = orNull(properties.name);
        if (name === null) return [];
        const [longitude, latitude] = geometry.coordinates;
        return [
            {
                name,
                address: addressOf(feature),
                postcode: orNull(properties.postcode),
                city: orNull(properties.city),
                countryCode: orNull(properties.countrycode),
                latitude,
                longitude,
                kind: orNull(properties.osm_value),
            },
        ];
    });

// R15, decision 0071: the first feature places an address, named or not (a house number is a good answer).
export const locationOf = (
    features: ReadonlyArray<PhotonFeature>,
): PlaceLocation | null => {
    const [first] = features;
    if (first === undefined) return null;
    const [longitude, latitude] = first.geometry.coordinates;
    const countryCode = orNull(first.properties.countrycode);
    return { latitude, longitude, countryCode };
};
