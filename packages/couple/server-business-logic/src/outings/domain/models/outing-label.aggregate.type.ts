import type {
    LabelColor,
    OutingLabelKind,
} from '@cocooning/couple-shared-kernel/enums';
import type {
    EntityMetadata,
    EntityMetadataSnapshot,
} from '@cocooning/shared-kernel/domain';
import type { OutingLabelId } from '../value-objects/outing-label-id.vo';
import type { OutingLabelName } from '../value-objects/outing-label-name.vo';

export type OutingLabelProps = {
    readonly id: OutingLabelId;
    readonly coupleId: string;
    readonly ownerId: string;
    name: OutingLabelName;
    color: LabelColor;
    readonly kind: OutingLabelKind;
    readonly version: number;
    metadata: EntityMetadata;
};

export type CreateOutingLabelInput = {
    readonly coupleId: string;
    readonly ownerId: string;
    readonly name: OutingLabelName;
    readonly color: LabelColor;
};

export type OutingLabelSnapshot = {
    readonly id: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly name: string;
    readonly color: LabelColor;
    readonly kind: OutingLabelKind;
    readonly version: number;
    readonly metadata: EntityMetadataSnapshot;
};
