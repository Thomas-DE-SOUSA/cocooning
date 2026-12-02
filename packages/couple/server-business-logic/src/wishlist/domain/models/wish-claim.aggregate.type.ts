import type {
    EntityMetadata,
    EntityMetadataSnapshot,
} from '@cocooning/shared-kernel/domain';
import type { WishClaimId } from '../value-objects/wish-claim-id.vo';
import type { Wish } from './wish.aggregate';

// ownerId is the partner who gives the wish, never its author (R7).
export type WishClaimProps = {
    readonly id: WishClaimId;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly wishId: string;
    purchased: boolean;
    readonly version: number;
    metadata: EntityMetadata;
};

export type CreateWishClaimInput = {
    readonly ownerId: string;
    readonly wish: Wish;
};

export type WishClaimSnapshot = {
    readonly id: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly wishId: string;
    readonly purchased: boolean;
    readonly version: number;
    readonly metadata: EntityMetadataSnapshot;
};
