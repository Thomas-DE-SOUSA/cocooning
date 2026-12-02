import { EntityMetadata } from '@cocooning/shared-kernel/domain';
import { WishId } from '../value-objects/wish-id.vo';
import { WishLink } from '../value-objects/wish-link.vo';
import { WishNote } from '../value-objects/wish-note.vo';
import { WishPrice } from '../value-objects/wish-price.vo';
import { WishTitle } from '../value-objects/wish-title.vo';
import type { WishProps, WishSnapshot } from './wish.aggregate.type';

// Stored data is read back without validation (domain.md rule 5).
export const wishPropsFromSnapshot = (snapshot: WishSnapshot): WishProps => ({
    id: WishId.from(snapshot.id),
    coupleId: snapshot.coupleId,
    ownerId: snapshot.ownerId,
    details: {
        title: WishTitle.from(snapshot.title),
        price:
            snapshot.priceCents === null
                ? null
                : WishPrice.from(snapshot.priceCents),
        size: snapshot.size,
        shoeSize: snapshot.shoeSize,
        color: snapshot.color,
        link: snapshot.link === null ? null : WishLink.from(snapshot.link),
        note: snapshot.note === null ? null : WishNote.from(snapshot.note),
        desireLevel: snapshot.desireLevel,
        labelId: snapshot.labelId,
    },
    photo: snapshot.photo,
    status: snapshot.status,
    version: snapshot.version,
    metadata: EntityMetadata.fromSnapshot(snapshot.metadata),
});

export const wishSnapshotFromProps = ({
    id,
    coupleId,
    ownerId,
    details,
    photo,
    status,
    version,
    metadata,
}: WishProps): WishSnapshot => ({
    id: id.getValue(),
    coupleId,
    ownerId,
    title: details.title.value,
    priceCents: details.price === null ? null : details.price.cents,
    size: details.size,
    shoeSize: details.shoeSize,
    color: details.color,
    link: details.link === null ? null : details.link.value,
    note: details.note === null ? null : details.note.value,
    desireLevel: details.desireLevel,
    labelId: details.labelId,
    photo,
    status,
    version,
    metadata: metadata.toSnapshot(),
});
