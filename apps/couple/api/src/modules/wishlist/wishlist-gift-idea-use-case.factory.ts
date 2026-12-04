import type { FactoryProvider, Type } from '@nestjs/common';
import {
    GiftIdeaPhotoFileService,
    GiftIdeaPreconditionService,
    GiftIdeaRepository,
    WishLinkReader,
} from '@cocooning/couple-server-business-logic/wishlist';
import { DateTimeProvider, FileStorage } from '@cocooning/shared-kernel/ports';

// Decision 0067: a gift idea publishes no event, so its use cases need no EventPublishingService.
export type GiftIdeaDependencies = {
    readonly repository: GiftIdeaRepository;
    readonly preconditions: GiftIdeaPreconditionService;
    readonly photoFiles: GiftIdeaPhotoFileService;
    readonly linkReader: WishLinkReader;
    readonly clock: DateTimeProvider;
};

const DEPENDENCIES = [
    GiftIdeaRepository,
    WishLinkReader,
    FileStorage,
    DateTimeProvider,
];

// The domain services are created inline, never providers (decision 0005).
const collect = (
    repository: GiftIdeaRepository,
    linkReader: WishLinkReader,
    fileStorage: FileStorage,
    clock: DateTimeProvider,
): GiftIdeaDependencies => ({
    repository,
    preconditions: new GiftIdeaPreconditionService(repository),
    photoFiles: new GiftIdeaPhotoFileService(fileStorage),
    linkReader,
    clock,
});

// A typed token: pairing one use case's token with another's factory does not compile.
export const giftIdeaUseCase = <T>(
    provide: Type<T>,
    build: (dependencies: GiftIdeaDependencies) => T,
): FactoryProvider<T> => ({
    provide,
    inject: DEPENDENCIES,
    useFactory: (...args: Parameters<typeof collect>) =>
        build(collect(...args)),
});
