import type { Prisma } from '@cocooning/couple-prisma/client';
import type { OutingSnapshot } from '@cocooning/couple-server-business-logic/outings';
import { toOutingPhotoColumns } from './outing-photo-columns';
import { toDayColumn, toDeletedAtColumn } from './outings-columns';

// The columns an update may change: never the id, the couple, the author, the creation date or the version.
export function toOutingState(snapshot: OutingSnapshot) {
    return {
        name: snapshot.name,
        labelId: snapshot.labelId,
        address: snapshot.address,
        countryCode: snapshot.countryCode,
        areaKind: snapshot.area === null ? null : snapshot.area.kind,
        areaDistrict: snapshot.area === null ? null : snapshot.area.district,
        priceRange: snapshot.priceRange,
        fixedPriceCents: snapshot.fixedPriceCents,
        cuisine: snapshot.cuisine,
        link: snapshot.link,
        note: snapshot.note,
        latitude: snapshot.latitude,
        longitude: snapshot.longitude,
        ...toOutingPhotoColumns(snapshot.photo),
        visibility: snapshot.visibility,
        status: snapshot.status,
        updatedAt: new Date(snapshot.metadata.updatedAt),
        deletedAt: toDeletedAtColumn(snapshot.metadata.deletedAt),
    };
}

// The memories are rewritten whole at each save (adapters.md rule 13).
export function toOutingMemoryRows(
    snapshot: OutingSnapshot,
): Prisma.OutingMemoryCreateManyInput[] {
    return snapshot.memories.map((memory) => ({
        id: memory.id,
        coupleId: snapshot.coupleId,
        outingId: snapshot.id,
        day: toDayColumn(memory.day),
        note: memory.note,
        recordedAt: new Date(memory.recordedAt),
        ...toOutingPhotoColumns(memory.photo),
    }));
}
