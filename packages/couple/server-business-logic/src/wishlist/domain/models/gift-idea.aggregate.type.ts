import type { WishDesireLevel } from '@cocooning/couple-shared-kernel/enums';
import type {
    EntityMetadata,
    EntityMetadataSnapshot,
} from '@cocooning/shared-kernel/domain';
import type { GiftIdeaDetails } from '../value-objects/gift-idea-details';
import type { GiftIdeaId } from '../value-objects/gift-idea-id.vo';
import type { GiftIdeaPhoto } from '../value-objects/gift-idea-photo';

export type GiftIdeaProps = {
    readonly id: GiftIdeaId;
    readonly coupleId: string;
    readonly ownerId: string;
    details: GiftIdeaDetails;
    photo: GiftIdeaPhoto | null;
    planned: boolean;
    purchased: boolean;
    readonly version: number;
    metadata: EntityMetadata;
};

export type CreateGiftIdeaInput = {
    readonly coupleId: string;
    readonly ownerId: string;
    readonly details: GiftIdeaDetails;
};

export type GiftIdeaSnapshot = {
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
    readonly photo: GiftIdeaPhoto | null;
    readonly planned: boolean;
    readonly purchased: boolean;
    readonly version: number;
    readonly metadata: EntityMetadataSnapshot;
};
