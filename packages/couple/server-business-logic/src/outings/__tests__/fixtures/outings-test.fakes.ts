import {
    type LabelColor,
    LabelColorEnum,
    type OutingVisibility,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import {
    DeterministicDateTimeProvider,
    FakeEventPublisherAdapter,
    FakeLoggerAdapter,
    FakeUuidV7GeneratorProvider,
    InMemoryFileStorage,
} from '@cocooning/shared-kernel/testing';
import { OutingPositionLookupService } from '../../application/services/outing-position-lookup.service';
import { UnlocatedOutingsService } from '../../application/services/unlocated-outings.service';
import { OutingLabel } from '../../domain/models/outing-label.aggregate';
import { Outing } from '../../domain/models/outing.aggregate';
import { OutingLabelPreconditionService } from '../../domain/services/outing-label-precondition.service';
import { OutingPhotoFileService } from '../../domain/services/outing-photo-file.service';
import { OutingPreconditionService } from '../../domain/services/outing-precondition.service';
import { StarterOutingLabelsService } from '../../domain/services/starter-outing-labels.service';
import {
    type OutingDetailsInput,
    createOutingDetails,
} from '../../domain/value-objects/outing-details';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingLabelName } from '../../domain/value-objects/outing-label-name.vo';
import { FakeOutingLinkReader } from '../secondary/adapters/fake-outing-link-reader';
import { FakePairedCoupleProvider } from '../secondary/adapters/fake-paired-couple.provider';
import { FakePlaceSearch } from '../secondary/adapters/fake-place-search';
import { FakePlaceSearchPacer } from '../secondary/adapters/fake-place-search-pacer';
import { OutingInMemoryRepository } from '../secondary/adapters/outing-in-memory.repository';
import { OutingLabelInMemoryRepository } from '../secondary/adapters/outing-label-in-memory.repository';
import { UnlocatedOutingInMemoryRepository } from '../secondary/adapters/unlocated-outing-in-memory.repository';
import {
    DA_MIMMO,
    MILLISECONDS_PER_HOUR,
    NOW,
    TODAY,
} from './outings-test.data';

export type GivenOutingOptions = {
    readonly visibility?: OutingVisibility;
    readonly done?: boolean;
};

// The fakes of the dates and the given steps; OutingsTestContext adds the use cases.
export class OutingsTestFakes {
    readonly dateTimeProvider = new DeterministicDateTimeProvider(NOW);
    readonly outingRepository = new OutingInMemoryRepository();
    readonly outingLabelRepository = new OutingLabelInMemoryRepository();
    readonly pairedCoupleProvider = new FakePairedCoupleProvider();
    readonly placeSearch = new FakePlaceSearch();
    readonly placeSearchPacer = new FakePlaceSearchPacer();
    readonly unlocatedOutingRepository = new UnlocatedOutingInMemoryRepository(
        this.outingRepository,
    );
    readonly linkReader = new FakeOutingLinkReader();
    readonly fileStorage = new InMemoryFileStorage();
    readonly eventPublisher = new FakeEventPublisherAdapter();
    readonly logger = new FakeLoggerAdapter();
    protected readonly eventPublishingService = new EventPublishingService(
        this.eventPublisher,
        this.logger,
    );
    protected readonly positionLookup = new OutingPositionLookupService(
        this.placeSearch,
        this.logger,
    );
    protected readonly unlocatedOutings = new UnlocatedOutingsService(
        this.outingRepository,
        this.positionLookup,
        this.placeSearchPacer,
    );
    protected readonly preconditions = new OutingPreconditionService(
        this.outingRepository,
    );
    protected readonly labelPreconditions = new OutingLabelPreconditionService(
        this.outingLabelRepository,
        this.outingRepository,
    );
    protected readonly photoFiles = new OutingPhotoFileService(
        this.fileStorage,
    );
    protected readonly starterLabels = new StarterOutingLabelsService(
        this.outingLabelRepository,
    );

    constructor() {
        OutingId.configure(new FakeUuidV7GeneratorProvider());
    }

    // The starter set of the couple, as the migration writes it, without events: Restaurant first.
    givenStarterLabelsOf(
        context: ExecutionContext,
    ): ReadonlyArray<OutingLabel> {
        const labels = OutingLabel.createStarterSet(
            context.coupleId,
            context.userId,
            this.dateTimeProvider.now(),
        );
        labels.forEach((label) => {
            label.clearDomainEvents();
            this.outingLabelRepository.seed(label);
        });
        return labels;
    }

    // A label of the couple's own, as if already in the database, without events.
    givenLabelOf(
        context: ExecutionContext,
        name = 'Ciné',
        color: LabelColor = LabelColorEnum.OCHRE,
    ): OutingLabel {
        const label = OutingLabel.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                name: OutingLabelName.create(name),
                color,
            },
            this.dateTimeProvider.now(),
        );
        label.clearDomainEvents();
        this.outingLabelRepository.seed(label);
        return label;
    }

    // A date of the author, as if already in the database, without events; done on TODAY if asked, keeping its visibility.
    givenOutingOf(
        context: ExecutionContext,
        label: OutingLabel,
        details: Partial<OutingDetailsInput> = {},
        {
            visibility = OutingVisibilityEnum.SHARED,
            done = false,
        }: GivenOutingOptions = {},
    ): Outing {
        const outing = Outing.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                details: createOutingDetails(
                    { ...DA_MIMMO, labelId: label.id.getValue(), ...details },
                    label.kind,
                ),
                visibility,
            },
            this.dateTimeProvider.now(),
        );
        if (done)
            outing.markDone(
                context.userId,
                { day: TODAY, note: null },
                visibility,
                this.dateTimeProvider.now(),
            );
        outing.clearDomainEvents();
        this.outingRepository.seed(outing);
        return outing;
    }

    advanceHours(hours: number): void {
        this.dateTimeProvider.advanceBy(hours * MILLISECONDS_PER_HOUR);
    }
}
