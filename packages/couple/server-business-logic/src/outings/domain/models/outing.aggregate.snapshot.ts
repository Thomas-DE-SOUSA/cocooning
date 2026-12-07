import { EntityMetadata } from '@cocooning/shared-kernel/domain';
import { OutingAddress } from '../value-objects/outing-address.vo';
import { OutingArea } from '../value-objects/outing-area.vo';
import { OutingFixedPrice } from '../value-objects/outing-fixed-price.vo';
import { OutingId } from '../value-objects/outing-id.vo';
import { OutingLink } from '../value-objects/outing-link.vo';
import { OutingName } from '../value-objects/outing-name.vo';
import { OutingPosition } from '../value-objects/outing-position.vo';
import { OutingMemory } from './outing-memory.entity';
import type { OutingProps, OutingSnapshot } from './outing.aggregate.type';

// Stored data is read back without validation (domain.md rule 5).
export const outingPropsFromSnapshot = (
    snapshot: OutingSnapshot,
): OutingProps => ({
    id: OutingId.from(snapshot.id),
    coupleId: snapshot.coupleId,
    ownerId: snapshot.ownerId,
    details: {
        name: OutingName.from(snapshot.name),
        labelId: snapshot.labelId,
        address:
            snapshot.address === null
                ? null
                : OutingAddress.from(snapshot.address, snapshot.countryCode),
        area:
            snapshot.area === null
                ? null
                : OutingArea.from(snapshot.area.kind, snapshot.area.district),
        priceRange: snapshot.priceRange,
        fixedPrice:
            snapshot.fixedPriceCents === null
                ? null
                : OutingFixedPrice.from(snapshot.fixedPriceCents),
        cuisine: snapshot.cuisine,
        link: snapshot.link === null ? null : OutingLink.from(snapshot.link),
        note: snapshot.note,
        position:
            snapshot.latitude === null || snapshot.longitude === null
                ? null
                : OutingPosition.from(snapshot.latitude, snapshot.longitude),
    },
    photo: snapshot.photo,
    visibility: snapshot.visibility,
    status: snapshot.status,
    memories: snapshot.memories.map((memory) =>
        OutingMemory.fromSnapshot(memory),
    ),
    version: snapshot.version,
    metadata: EntityMetadata.fromSnapshot(snapshot.metadata),
});

export const outingSnapshotFromProps = ({
    id,
    coupleId,
    ownerId,
    details,
    photo,
    visibility,
    status,
    memories,
    version,
    metadata,
}: OutingProps): OutingSnapshot => ({
    id: id.getValue(),
    coupleId,
    ownerId,
    name: details.name.value,
    labelId: details.labelId,
    address: details.address === null ? null : details.address.value,
    countryCode: details.address === null ? null : details.address.countryCode,
    area:
        details.area === null
            ? null
            : { kind: details.area.kind, district: details.area.district },
    priceRange: details.priceRange,
    fixedPriceCents:
        details.fixedPrice === null ? null : details.fixedPrice.cents,
    cuisine: details.cuisine,
    link: details.link === null ? null : details.link.value,
    note: details.note,
    latitude: details.position === null ? null : details.position.latitude,
    longitude: details.position === null ? null : details.position.longitude,
    photo,
    visibility,
    status,
    memories: memories.map((memory) => memory.toSnapshot()),
    version,
    metadata: metadata.toSnapshot(),
});
