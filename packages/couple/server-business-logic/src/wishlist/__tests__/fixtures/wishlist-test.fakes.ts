import {
    type LabelColor,
    LabelColorEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import {
    DeterministicDateTimeProvider,
    FakeEventPublisherAdapter,
    FakeLoggerAdapter,
    FakeUuidV7GeneratorProvider,
    InMemoryFileStorage,
    InMemoryUnitOfWork,
} from '@cocooning/shared-kernel/testing';
import { WishClaim } from '../../domain/models/wish-claim.aggregate';
import { WishLabel } from '../../domain/models/wish-label.aggregate';
import { Wish } from '../../domain/models/wish.aggregate';
import { ClaimedWishesService } from '../../domain/services/claimed-wishes.service';
import { WishClaimPreconditionService } from '../../domain/services/wish-claim-precondition.service';
import { WishLabelPreconditionService } from '../../domain/services/wish-label-precondition.service';
import { WishPhotoFileService } from '../../domain/services/wish-photo-file.service';
import { WishPreconditionService } from '../../domain/services/wish-precondition.service';
import {
    type WishDetailsInput,
    createWishDetails,
} from '../../domain/value-objects/wish-details';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishLabelName } from '../../domain/value-objects/wish-label-name.vo';
import { FakePairedCoupleProvider } from '../secondary/adapters/fake-paired-couple.provider';
import { FakeWishLinkReader } from '../secondary/adapters/fake-wish-link-reader';
import { WishClaimInMemoryRepository } from '../secondary/adapters/wish-claim-in-memory.repository';
import { WishInMemoryRepository } from '../secondary/adapters/wish-in-memory.repository';
import { WishLabelInMemoryRepository } from '../secondary/adapters/wish-label-in-memory.repository';
import { MILLISECONDS_PER_HOUR, NOW, SCARF } from './wishlist-test.data';

// The fakes of the wishlist and the given steps; WishlistTestContext adds the use cases.
export class WishlistTestFakes {
    readonly dateTimeProvider = new DeterministicDateTimeProvider(NOW);
    readonly wishRepository = new WishInMemoryRepository();
    readonly wishClaimRepository = new WishClaimInMemoryRepository();
    readonly wishLabelRepository = new WishLabelInMemoryRepository();
    readonly pairedCoupleProvider = new FakePairedCoupleProvider();
    readonly eventPublisher = new FakeEventPublisherAdapter();
    readonly logger = new FakeLoggerAdapter();
    readonly unitOfWork = new InMemoryUnitOfWork();
    readonly fileStorage = new InMemoryFileStorage();
    readonly wishLinkReader = new FakeWishLinkReader();
    protected readonly eventPublishingService = new EventPublishingService(
        this.eventPublisher,
        this.logger,
    );
    protected readonly preconditions = new WishPreconditionService(
        this.wishRepository,
    );
    protected readonly claimPreconditions = new WishClaimPreconditionService(
        this.wishClaimRepository,
    );
    protected readonly labelPreconditions = new WishLabelPreconditionService(
        this.wishLabelRepository,
    );
    protected readonly photoFiles = new WishPhotoFileService(this.fileStorage);
    protected readonly claimedWishes = new ClaimedWishesService(
        this.wishClaimRepository,
        this.wishRepository,
    );

    constructor() {
        WishId.configure(new FakeUuidV7GeneratorProvider());
    }

    // A wish of the author, as if already in the database, without events.
    givenWishOf(
        context: ExecutionContext,
        details: Partial<WishDetailsInput> = {},
    ): Wish {
        const wish = Wish.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                details: createWishDetails({ ...SCARF, ...details }),
            },
            this.dateTimeProvider.now(),
        );
        wish.clearDomainEvents();
        this.wishRepository.seed(wish);
        return wish;
    }

    givenSetAsideWishOf(
        context: ExecutionContext,
        details: Partial<WishDetailsInput> = {},
    ): Wish {
        return this.givenSetAside(this.givenWishOf(context, details));
    }

    // The stored wish, set aside by its author, without events.
    givenSetAside(wish: Wish): Wish {
        const { ownerId } = wish.toSnapshot();
        const stored = Wish.fromSnapshot(wish.toSnapshot());
        stored.setAside(ownerId, null, this.dateTimeProvider.now());
        stored.clearDomainEvents();
        this.wishRepository.seed(stored);
        return stored;
    }

    // A claim of the giver on a wish, as if already in the database, without events.
    givenClaimOf(
        giver: ExecutionContext,
        wish: Wish,
        purchased = false,
    ): WishClaim {
        const claim = WishClaim.create(
            { ownerId: giver.userId, wish },
            this.dateTimeProvider.now(),
        );
        claim.markPurchased(purchased, this.dateTimeProvider.now());
        claim.clearDomainEvents();
        this.wishClaimRepository.seed(claim);
        return claim;
    }

    // A label of the couple, as if already in the database, without events.
    givenLabelOf(
        context: ExecutionContext,
        name = 'Vêtements',
        color: LabelColor = LabelColorEnum.SAGE,
    ): WishLabel {
        const label = WishLabel.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                name: WishLabelName.create(name),
                color,
            },
            this.dateTimeProvider.now(),
        );
        label.clearDomainEvents();
        this.wishLabelRepository.seed(label);
        return label;
    }

    advanceHours(hours: number): void {
        this.dateTimeProvider.advanceBy(hours * MILLISECONDS_PER_HOUR);
    }
}
