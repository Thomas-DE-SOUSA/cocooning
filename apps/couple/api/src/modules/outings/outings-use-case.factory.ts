import type { FactoryProvider, Type } from '@nestjs/common';
import {
    OutingLabelPreconditionService,
    OutingLabelRepository,
    OutingLinkReader,
    OutingPhotoFileService,
    OutingPositionLookupService,
    OutingPreconditionService,
    OutingRepository,
    StarterOutingLabelsService,
} from '@cocooning/couple-server-business-logic/outings';
import { EventPublishingService } from '@cocooning/shared-kernel/application';
import {
    DateTimeProvider,
    EventPublisher,
    FileStorage,
    Logger,
} from '@cocooning/shared-kernel/ports';

export type OutingsDependencies = {
    readonly repository: OutingRepository;
    readonly preconditions: OutingPreconditionService;
    readonly labelRepository: OutingLabelRepository;
    readonly labelPreconditions: OutingLabelPreconditionService;
    readonly positionLookup: OutingPositionLookupService;
    readonly starterLabels: StarterOutingLabelsService;
    readonly photoFiles: OutingPhotoFileService;
    readonly linkReader: OutingLinkReader;
    readonly clock: DateTimeProvider;
    readonly publishing: EventPublishingService;
};

const DEPENDENCIES = [
    OutingRepository,
    OutingLabelRepository,
    FileStorage,
    OutingLinkReader,
    OutingPositionLookupService,
    DateTimeProvider,
    EventPublisher,
    Logger,
];

// The domain services are created inline, never providers (decision 0005).
const collect = (
    repository: OutingRepository,
    labelRepository: OutingLabelRepository,
    fileStorage: FileStorage,
    linkReader: OutingLinkReader,
    positionLookup: OutingPositionLookupService,
    clock: DateTimeProvider,
    publisher: EventPublisher,
    logger: Logger,
): OutingsDependencies => {
    logger.setContext(EventPublishingService.name);
    return {
        repository,
        preconditions: new OutingPreconditionService(repository),
        labelRepository,
        labelPreconditions: new OutingLabelPreconditionService(
            labelRepository,
            repository,
        ),
        positionLookup,
        starterLabels: new StarterOutingLabelsService(labelRepository),
        photoFiles: new OutingPhotoFileService(fileStorage),
        linkReader,
        clock,
        publishing: new EventPublishingService(publisher, logger),
    };
};

// A typed token: pairing one use case's token with another's factory does not compile.
export const outingsUseCase = <T>(
    provide: Type<T>,
    build: (dependencies: OutingsDependencies) => T,
): FactoryProvider<T> => ({
    provide,
    inject: DEPENDENCIES,
    useFactory: (...args: Parameters<typeof collect>) =>
        build(collect(...args)),
});
