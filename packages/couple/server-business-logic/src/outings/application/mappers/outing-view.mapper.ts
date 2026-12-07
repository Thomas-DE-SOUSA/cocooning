import type {
    OutingPriceRange,
    OutingStatus,
    OutingVisibility,
} from '@cocooning/couple-shared-kernel/enums';
import type { Outing } from '../../domain/models/outing.aggregate';
import type { OutingAreaSnapshot } from '../../domain/models/outing.aggregate.type';

export type OutingMemoryView = {
    readonly outingMemoryId: string;
    readonly day: string;
    readonly note: string | null;
    readonly photoId: string | null;
};

// The one shape of a date for both partners; a private date only ever reaches its author (R1).
export type OutingView = {
    readonly outingId: string;
    readonly ownerId: string;
    readonly isOwner: boolean;
    readonly name: string;
    readonly labelId: string;
    readonly address: string | null;
    readonly countryCode: string | null;
    readonly area: OutingAreaSnapshot | null;
    readonly priceRange: OutingPriceRange | null;
    readonly fixedPriceCents: number | null;
    readonly cuisine: string | null;
    readonly link: string | null;
    readonly note: string | null;
    readonly latitude: number | null;
    readonly longitude: number | null;
    readonly photoId: string | null;
    readonly visibility: OutingVisibility;
    readonly status: OutingStatus;
    readonly memories: ReadonlyArray<OutingMemoryView>;
    readonly updatedAt: Date;
};

export const toOutingView = (outing: Outing, readerId: string): OutingView => {
    const snapshot = outing.toSnapshot();
    return {
        outingId: snapshot.id,
        ownerId: snapshot.ownerId,
        isOwner: snapshot.ownerId === readerId,
        name: snapshot.name,
        labelId: snapshot.labelId,
        address: snapshot.address,
        countryCode: snapshot.countryCode,
        area: snapshot.area,
        priceRange: snapshot.priceRange,
        fixedPriceCents: snapshot.fixedPriceCents,
        cuisine: snapshot.cuisine,
        link: snapshot.link,
        note: snapshot.note,
        latitude: snapshot.latitude,
        longitude: snapshot.longitude,
        photoId: snapshot.photo === null ? null : snapshot.photo.photoId,
        visibility: snapshot.visibility,
        status: snapshot.status,
        memories: snapshot.memories.map(({ id, day, note, photo }) => ({
            outingMemoryId: id,
            day,
            note,
            photoId: photo === null ? null : photo.photoId,
        })),
        updatedAt: outing.updatedAt,
    };
};

export const toOutingViews = (
    outings: ReadonlyArray<Outing>,
    readerId: string,
): ReadonlyArray<OutingView> =>
    outings.map((outing) => toOutingView(outing, readerId));
