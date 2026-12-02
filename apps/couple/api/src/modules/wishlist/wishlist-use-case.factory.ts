import type { FactoryProvider, Type } from '@nestjs/common';
import {
    ClaimedWishesService,
    WishClaimPreconditionService,
    WishClaimRepository,
    WishLabelPreconditionService,
    WishLabelRepository,
    WishPhotoFileService,
    WishPreconditionService,
    WishRepository,
} from '@cocooning/couple-server-business-logic/wishlist';
import { EventPublishingService } from '@cocooning/shared-kernel/application';
import {
    DateTimeProvider,
    EventPublisher,
    FileStorage,
    Logger,
    UnitOfWork,
} from '@cocooning/shared-kernel/ports';

export type WishlistDependencies = {
    readonly repository: WishRepository;
    readonly preconditions: WishPreconditionService;
    readonly claimRepository: WishClaimRepository;
    readonly claimPreconditions: WishClaimPreconditionService;
    readonly claimedWishes: ClaimedWishesService;
    readonly labelRepository: WishLabelRepository;
    readonly labelPreconditions: WishLabelPreconditionService;
    readonly photoFiles: WishPhotoFileService;
    readonly unitOfWork: UnitOfWork;
    readonly clock: DateTimeProvider;
    readonly publishing: EventPublishingService;
};

const DEPENDENCIES = [
    WishRepository,
    WishClaimRepository,
    WishLabelRepository,
    FileStorage,
    UnitOfWork,
    DateTimeProvider,
    EventPublisher,
    Logger,
];

// The domain services are created inline, never providers (decision 0005).
const collect = (
    repository: WishRepository,
    claimRepository: WishClaimRepository,
    labelRepository: WishLabelRepository,
    fileStorage: FileStorage,
    unitOfWork: UnitOfWork,
    clock: DateTimeProvider,
    publisher: EventPublisher,
    logger: Logger,
): WishlistDependencies => {
    logger.setContext(EventPublishingService.name);
    return {
        repository,
        preconditions: new WishPreconditionService(repository),
        claimRepository,
        claimPreconditions: new WishClaimPreconditionService(claimRepository),
        claimedWishes: new ClaimedWishesService(claimRepository, repository),
        labelRepository,
        labelPreconditions: new WishLabelPreconditionService(labelRepository),
        photoFiles: new WishPhotoFileService(fileStorage),
        unitOfWork,
        clock,
        publishing: new EventPublishingService(publisher, logger),
    };
};

// A typed token: pairing one use case's token with another's factory does not compile.
export const wishlistUseCase = <T>(
    provide: Type<T>,
    build: (dependencies: WishlistDependencies) => T,
): FactoryProvider<T> => ({
    provide,
    inject: DEPENDENCIES,
    useFactory: (...args: Parameters<typeof collect>) =>
        build(collect(...args)),
});
