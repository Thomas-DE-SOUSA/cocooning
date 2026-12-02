import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';
import type {
    EntityMetadata,
    EntityMetadataSnapshot,
} from '@cocooning/shared-kernel/domain';
import type { WishLabelId } from '../value-objects/wish-label-id.vo';
import type { WishLabelName } from '../value-objects/wish-label-name.vo';

export type WishLabelProps = {
    readonly id: WishLabelId;
    readonly coupleId: string;
    readonly ownerId: string;
    name: WishLabelName;
    color: LabelColor;
    readonly version: number;
    metadata: EntityMetadata;
};

export type CreateWishLabelInput = {
    readonly coupleId: string;
    readonly ownerId: string;
    readonly name: WishLabelName;
    readonly color: LabelColor;
};

export type WishLabelSnapshot = {
    readonly id: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly name: string;
    readonly color: LabelColor;
    readonly version: number;
    readonly metadata: EntityMetadataSnapshot;
};
