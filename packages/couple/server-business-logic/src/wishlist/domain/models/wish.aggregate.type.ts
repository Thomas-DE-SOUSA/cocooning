import type {
    WishDesireLevel,
    WishStatus,
} from '@cocooning/couple-shared-kernel/enums';
import type {
    EntityMetadata,
    EntityMetadataSnapshot,
} from '@cocooning/shared-kernel/domain';
import type { WishDetails } from '../value-objects/wish-details';
import type { WishId } from '../value-objects/wish-id.vo';

export type WishProps = {
    readonly id: WishId;
    readonly coupleId: string;
    readonly ownerId: string;
    details: WishDetails;
    status: WishStatus;
    readonly version: number;
    metadata: EntityMetadata;
};

export type CreateWishInput = {
    readonly coupleId: string;
    readonly ownerId: string;
    readonly details: WishDetails;
};

export type WishSnapshot = {
    readonly id: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly title: string;
    readonly priceCents: number | null;
    readonly size: string | null;
    readonly shoeSize: string | null;
    readonly color: string | null;
    readonly link: string | null;
    readonly note: string | null;
    readonly desireLevel: WishDesireLevel;
    readonly labelId: string | null;
    readonly status: WishStatus;
    readonly version: number;
    readonly metadata: EntityMetadataSnapshot;
};
