import type { InstantPhotoContentType } from '@cocooning/couple-shared-kernel/enums';
import { AggregateRoot, EntityMetadata } from '@cocooning/shared-kernel/domain';
import { GiftIdeaStatusValidator } from '../services/gift-idea-status.validator';
import type { GiftIdeaDetails } from '../value-objects/gift-idea-details';
import { GiftIdeaId } from '../value-objects/gift-idea-id.vo';
import {
    existingGiftIdeaPhoto,
    giftIdeaPhotoFileKey,
} from '../value-objects/gift-idea-photo';
import { GiftIdeaPhotoId } from '../value-objects/gift-idea-photo-id.vo';
import {
    giftIdeaPropsFromSnapshot,
    giftIdeaSnapshotFromProps,
} from './gift-idea.aggregate.snapshot';
import type {
    CreateGiftIdeaInput,
    GiftIdeaProps,
    GiftIdeaSnapshot,
} from './gift-idea.aggregate.type';

const INITIAL_VERSION = 1;

// R13, R16: an idea of the giver for the partner, read and changed by its author only, which the repository's
// filter on ownerId guarantees. Decision 0067: no domain event, nothing reacts to an idea and a notice would betray it.
export class GiftIdea extends AggregateRoot {
    private constructor(private readonly props: GiftIdeaProps) {
        super();
    }

    static create(input: CreateGiftIdeaInput, now: Date): GiftIdea {
        return new GiftIdea({
            ...input,
            id: GiftIdeaId.generate(),
            photo: null,
            planned: false,
            purchased: false,
            version: INITIAL_VERSION,
            metadata: EntityMetadata.create(now),
        });
    }

    static fromSnapshot(snapshot: GiftIdeaSnapshot): GiftIdea {
        return new GiftIdea(giftIdeaPropsFromSnapshot(snapshot));
    }

    edit(details: GiftIdeaDetails, now: Date): void {
        this.props.details = details;
        this.touch(now);
    }

    // R14: a new photo under a new key, returned so that its file is stored before the idea is saved.
    replacePhoto(contentType: InstantPhotoContentType, now: Date): string {
        const photoId = GiftIdeaPhotoId.generate().getValue();
        this.props.photo = { photoId, contentType };
        this.touch(now);
        return giftIdeaPhotoFileKey(this.props.coupleId, this.props.photo);
    }

    // R14: the key returned is the file to delete once the idea is saved.
    removePhoto(now: Date): string {
        const photo = existingGiftIdeaPhoto(this.props.photo);
        this.props.photo = null;
        this.touch(now);
        return giftIdeaPhotoFileKey(this.props.coupleId, photo);
    }

    // R15: « Je vais l'offrir » moves the idea into « À offrir ».
    plan(now: Date): void {
        GiftIdeaStatusValidator.ensurePlanned(this.props.planned, false);
        this.props.planned = true;
        this.touch(now);
    }

    // R15: « Je ne vais plus l'offrir » makes it a plain idea again, « Acheté » cleared.
    unplan(now: Date): void {
        GiftIdeaStatusValidator.ensurePlanned(this.props.planned, true);
        this.props.planned = false;
        this.props.purchased = false;
        this.touch(now);
    }

    // R15: the « Acheté » box of a planned idea, ticked or cleared.
    markPurchased(purchased: boolean, now: Date): void {
        GiftIdeaStatusValidator.ensurePlanned(this.props.planned, true);
        this.props.purchased = purchased;
        this.touch(now);
    }

    // R16: softly; its photo file is deleted by the use case once the idea is saved.
    delete(now: Date): void {
        this.props.metadata = this.props.metadata.recordDeletion(now);
    }

    get id(): GiftIdeaId {
        return this.props.id;
    }

    get photoFileKey(): string | null {
        const { coupleId, photo } = this.props;
        return photo === null ? null : giftIdeaPhotoFileKey(coupleId, photo);
    }

    get updatedAt(): Date {
        return this.props.metadata.updatedAt;
    }

    toSnapshot(): GiftIdeaSnapshot {
        return giftIdeaSnapshotFromProps(this.props);
    }

    private touch(now: Date): void {
        this.props.metadata = this.props.metadata.recordUpdate(now);
    }
}
