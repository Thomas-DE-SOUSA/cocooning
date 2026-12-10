import {
    type InstantPhotoContentType,
    type WishStatus,
    WishStatusEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    AggregateRoot,
    type DomainEvent,
    EntityMetadata,
} from '@cocooning/shared-kernel/domain';
import { WishCreatedEvent } from '../events/wish-created.event';
import { WishEditedEvent } from '../events/wish-edited.event';
import { WishRestoredEvent } from '../events/wish-restored.event';
import { WishSetAsideEvent } from '../events/wish-set-aside.event';
import { WishWithdrawnEvent } from '../events/wish-withdrawn.event';
import {
    type WishClaimNoticeData,
    type WishFactData,
    type WishlistEventParams,
    wishlistEventParamsOf,
} from '../events/wishlist-event-params';
import { WishAccessValidator } from '../services/wish-access.validator';
import type { WishDetails } from '../value-objects/wish-details';
import { WishId } from '../value-objects/wish-id.vo';
import {
    type WishPhoto,
    existingWishPhoto,
    wishPhotoFileKey,
} from '../value-objects/wish-photo';
import { WishPhotoId } from '../value-objects/wish-photo-id.vo';
import type { WishClaim } from './wish-claim.aggregate';
import {
    wishPropsFromSnapshot,
    wishSnapshotFromProps,
} from './wish.aggregate.snapshot';
import type {
    CreateWishInput,
    WishProps,
    WishSnapshot,
} from './wish.aggregate.type';

const INITIAL_VERSION = 1;

type WishClaimNoticeClass = new (
    params: WishlistEventParams<WishClaimNoticeData>,
) => DomainEvent;

// R1: a wish belongs to its author and to the couple; R5: only its author changes it.
export class Wish extends AggregateRoot {
    private constructor(private readonly props: WishProps) {
        super();
    }

    static create(input: CreateWishInput, now: Date): Wish {
        const wish = new Wish({
            ...input,
            id: WishId.generate(),
            photo: null,
            status: WishStatusEnum.AVAILABLE,
            version: INITIAL_VERSION,
            metadata: EntityMetadata.create(now),
        });
        const data = { ownerId: input.ownerId, ...wish.fact() };
        wish.addDomainEvent(
            new WishCreatedEvent(
                wishlistEventParamsOf(wish.props, input.ownerId, now, data),
            ),
        );
        return wish;
    }

    static fromSnapshot(snapshot: WishSnapshot): Wish {
        return new Wish(wishPropsFromSnapshot(snapshot));
    }

    edit(userId: string, details: WishDetails, now: Date): void {
        WishAccessValidator.ensureAuthor(this.props.ownerId, userId);
        this.props.details = details;
        this.recordEdit(userId, now);
    }

    // R2, R5: a new photo under a new key, returned so that its file is stored before the wish is saved.
    replacePhoto(
        userId: string,
        contentType: InstantPhotoContentType,
        now: Date,
    ): string {
        this.recordEdit(userId, now);
        const photoId = WishPhotoId.generate().getValue();
        this.props.photo = { photoId, contentType };
        return wishPhotoFileKey(this.props.coupleId, this.props.photo);
    }

    // R2, R5: the key returned is the file to delete once the wish is saved.
    removePhoto(userId: string, now: Date): string {
        WishAccessValidator.ensureAuthor(this.props.ownerId, userId);
        const photo = existingWishPhoto(this.props.photo);
        this.recordEdit(userId, now);
        this.props.photo = null;
        return wishPhotoFileKey(this.props.coupleId, photo);
    }

    // R9, R10: the claim, read for the notification only, is never shown to the author.
    setAside(userId: string, claim: WishClaim | null, now: Date): void {
        this.move(
            userId,
            WishStatusEnum.AVAILABLE,
            WishStatusEnum.SET_ASIDE,
            now,
        );
        this.record(WishSetAsideEvent, userId, now, claim !== null);
    }

    // R11
    restore(userId: string, claim: WishClaim | null, now: Date): void {
        this.move(
            userId,
            WishStatusEnum.SET_ASIDE,
            WishStatusEnum.AVAILABLE,
            now,
        );
        this.record(WishRestoredEvent, userId, now, claim !== null);
    }

    // R12: softly; the partner hears of it only if the gift was claimed and not yet purchased.
    delete(userId: string, claim: WishClaim | null, now: Date): void {
        WishAccessValidator.ensureAuthor(this.props.ownerId, userId);
        this.props.metadata = this.props.metadata.recordDeletion(now);
        const claimedByPartner = claim !== null && !claim.purchased;
        this.record(WishWithdrawnEvent, userId, now, claimedByPartner);
    }

    get id(): WishId {
        return this.props.id;
    }

    get coupleId(): string {
        return this.props.coupleId;
    }

    get ownerId(): string {
        return this.props.ownerId;
    }

    get photo(): WishPhoto | null {
        return this.props.photo;
    }

    get photoFileKey(): string | null {
        const { coupleId, photo } = this.props;
        return photo === null ? null : wishPhotoFileKey(coupleId, photo);
    }

    get updatedAt(): Date {
        return this.props.metadata.updatedAt;
    }

    toSnapshot(): WishSnapshot {
        return wishSnapshotFromProps(this.props);
    }

    // Decision 0081: the title the notification of the other partner shows.
    private fact(): WishFactData {
        return { title: this.props.details.title.value };
    }

    // R5; a photo change is an edit too, with the same event and never the photo (core.md rule 33).
    private recordEdit(userId: string, now: Date): void {
        WishAccessValidator.ensureAuthor(this.props.ownerId, userId);
        this.props.metadata = this.props.metadata.recordUpdate(now);
        const params = wishlistEventParamsOf(
            this.props,
            userId,
            now,
            this.fact(),
        );
        this.addDomainEvent(new WishEditedEvent(params));
    }

    private move(
        userId: string,
        from: WishStatus,
        to: WishStatus,
        now: Date,
    ): void {
        WishAccessValidator.ensureAuthor(this.props.ownerId, userId);
        WishAccessValidator.ensureStatus(this.props.status, from);
        this.props.status = to;
        this.props.metadata = this.props.metadata.recordUpdate(now);
    }

    private record(
        Event: WishClaimNoticeClass,
        userId: string,
        now: Date,
        claimedByPartner: boolean,
    ): void {
        const params = wishlistEventParamsOf(this.props, userId, now, {
            ...this.fact(),
            claimedByPartner,
        });
        this.addDomainEvent(new Event(params));
    }
}
