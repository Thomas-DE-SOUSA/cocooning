import type {
    OutingAreaKind,
    OutingPriceRange,
    OutingStatus,
    OutingVisibility,
} from '@cocooning/couple-shared-kernel/enums';
import type {
    EntityMetadata,
    EntityMetadataSnapshot,
} from '@cocooning/shared-kernel/domain';
import type { OutingDetails } from '../value-objects/outing-details';
import type { OutingId } from '../value-objects/outing-id.vo';
import type { OutingPhoto } from '../value-objects/outing-photo';
import type {
    OutingMemory,
    OutingMemorySnapshot,
} from './outing-memory.entity';

export type OutingProps = {
    readonly id: OutingId;
    readonly coupleId: string;
    readonly ownerId: string;
    details: OutingDetails;
    photo: OutingPhoto | null;
    visibility: OutingVisibility;
    status: OutingStatus;
    memories: ReadonlyArray<OutingMemory>;
    readonly version: number;
    metadata: EntityMetadata;
};

export type CreateOutingInput = {
    readonly coupleId: string;
    readonly ownerId: string;
    readonly details: OutingDetails;
    readonly visibility: OutingVisibility;
};

export type OutingMemoryInput = {
    readonly day: string;
    readonly note: string | null;
};

export type OutingAreaSnapshot = {
    readonly kind: OutingAreaKind;
    readonly district: number | null;
};

export type OutingSnapshot = {
    readonly id: string;
    readonly coupleId: string;
    readonly ownerId: string;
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
    readonly photo: OutingPhoto | null;
    readonly visibility: OutingVisibility;
    readonly status: OutingStatus;
    // The most recent first (R12).
    readonly memories: ReadonlyArray<OutingMemorySnapshot>;
    readonly version: number;
    readonly metadata: EntityMetadataSnapshot;
};
