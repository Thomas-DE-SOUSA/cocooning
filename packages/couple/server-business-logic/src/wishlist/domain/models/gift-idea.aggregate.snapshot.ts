import { EntityMetadata } from '@cocooning/shared-kernel/domain';
import { GiftIdeaId } from '../value-objects/gift-idea-id.vo';
import { WishLink } from '../value-objects/wish-link.vo';
import { WishNote } from '../value-objects/wish-note.vo';
import { WishPrice } from '../value-objects/wish-price.vo';
import { WishTitle } from '../value-objects/wish-title.vo';
import type {
    GiftIdeaProps,
    GiftIdeaSnapshot,
} from './gift-idea.aggregate.type';

// Stored data is read back without validation (domain.md rule 5).
export const giftIdeaPropsFromSnapshot = (
    snapshot: GiftIdeaSnapshot,
): GiftIdeaProps => ({
    id: GiftIdeaId.from(snapshot.id),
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
    },
    photo: snapshot.photo,
    planned: snapshot.planned,
    purchased: snapshot.purchased,
    version: snapshot.version,
    metadata: EntityMetadata.fromSnapshot(snapshot.metadata),
});

export const giftIdeaSnapshotFromProps = ({
    id,
    coupleId,
    ownerId,
    details,
    photo,
    planned,
    purchased,
    version,
    metadata,
}: GiftIdeaProps): GiftIdeaSnapshot => ({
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
    photo,
    planned,
    purchased,
    version,
    metadata: metadata.toSnapshot(),
});
