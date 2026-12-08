import { OutingsCoupleGuardService } from '../../application/services/outings-couple-guard.service';
import { CreateOutingLabelUseCase } from '../../application/use-cases/create-outing-label.use-case';
import { CreateOutingUseCase } from '../../application/use-cases/create-outing.use-case';
import { CreateStarterOutingLabelsUseCase } from '../../application/use-cases/create-starter-outing-labels.use-case';
import { DeleteOutingLabelUseCase } from '../../application/use-cases/delete-outing-label.use-case';
import { DeleteOutingUseCase } from '../../application/use-cases/delete-outing.use-case';
import { EditOutingLabelUseCase } from '../../application/use-cases/edit-outing-label.use-case';
import { EditOutingMemoryUseCase } from '../../application/use-cases/edit-outing-memory.use-case';
import { EditOutingUseCase } from '../../application/use-cases/edit-outing.use-case';
import { GetOutingUseCase } from '../../application/use-cases/get-outing.use-case';
import { ListOutingLabelsUseCase } from '../../application/use-cases/list-outing-labels.use-case';
import { ListOutingMemoriesUseCase } from '../../application/use-cases/list-outing-memories.use-case';
import { ListPlannedOutingsUseCase } from '../../application/use-cases/list-planned-outings.use-case';
import { LocateOutingsUseCase } from '../../application/use-cases/locate-outings.use-case';
import { MakeOutingPrivateUseCase } from '../../application/use-cases/make-outing-private.use-case';
import { MarkOutingDoneUseCase } from '../../application/use-cases/mark-outing-done.use-case';
import { SearchPlacesUseCase } from '../../application/use-cases/search-places.use-case';
import { RevisitOutingUseCase } from '../../application/use-cases/revisit-outing.use-case';
import { ShareOutingUseCase } from '../../application/use-cases/share-outing.use-case';
import { SetOutingPhotoUseCase } from '../../application/use-cases/set-outing-photo.use-case';
import { RemoveOutingPhotoUseCase } from '../../application/use-cases/remove-outing-photo.use-case';
import { GetOutingPhotoFileUseCase } from '../../application/use-cases/get-outing-photo-file.use-case';
import { SetOutingMemoryPhotoUseCase } from '../../application/use-cases/set-outing-memory-photo.use-case';
import { RemoveOutingMemoryPhotoUseCase } from '../../application/use-cases/remove-outing-memory-photo.use-case';
import { GetOutingMemoryPhotoFileUseCase } from '../../application/use-cases/get-outing-memory-photo-file.use-case';
import { PreviewOutingLinkUseCase } from '../../application/use-cases/preview-outing-link.use-case';
import { SetOutingPhotoFromLinkUseCase } from '../../application/use-cases/set-outing-photo-from-link.use-case';
import { OutingsTestFakes } from './outings-test.fakes';

// Wires the use cases as the API does; configures the process-wide UUID generator: call `OutingId.resetForTests()` in afterEach.
export class OutingsTestContext extends OutingsTestFakes {
    outingsCoupleGuardService(): OutingsCoupleGuardService {
        return new OutingsCoupleGuardService(this.pairedCoupleProvider);
    }

    listPlannedOutingsUseCase(): ListPlannedOutingsUseCase {
        return new ListPlannedOutingsUseCase(this.outingRepository);
    }

    listOutingMemoriesUseCase(): ListOutingMemoriesUseCase {
        return new ListOutingMemoriesUseCase(this.outingRepository);
    }

    getOutingUseCase(): GetOutingUseCase {
        return new GetOutingUseCase(this.preconditions);
    }

    createOutingUseCase(): CreateOutingUseCase {
        return new CreateOutingUseCase(
            this.outingRepository,
            this.labelPreconditions,
            this.positionLookup,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    editOutingUseCase(): EditOutingUseCase {
        return new EditOutingUseCase(
            this.outingRepository,
            this.preconditions,
            this.labelPreconditions,
            this.positionLookup,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    deleteOutingUseCase(): DeleteOutingUseCase {
        return new DeleteOutingUseCase(...this.photoDependencies());
    }

    shareOutingUseCase(): ShareOutingUseCase {
        return new ShareOutingUseCase(...this.outingDependencies());
    }

    makeOutingPrivateUseCase(): MakeOutingPrivateUseCase {
        return new MakeOutingPrivateUseCase(...this.outingDependencies());
    }

    markOutingDoneUseCase(): MarkOutingDoneUseCase {
        return new MarkOutingDoneUseCase(...this.outingDependencies());
    }

    revisitOutingUseCase(): RevisitOutingUseCase {
        return new RevisitOutingUseCase(...this.outingDependencies());
    }

    editOutingMemoryUseCase(): EditOutingMemoryUseCase {
        return new EditOutingMemoryUseCase(...this.outingDependencies());
    }

    listOutingLabelsUseCase(): ListOutingLabelsUseCase {
        return new ListOutingLabelsUseCase(this.outingLabelRepository);
    }

    createOutingLabelUseCase(): CreateOutingLabelUseCase {
        return new CreateOutingLabelUseCase(...this.labelDependencies());
    }

    editOutingLabelUseCase(): EditOutingLabelUseCase {
        return new EditOutingLabelUseCase(...this.labelDependencies());
    }

    deleteOutingLabelUseCase(): DeleteOutingLabelUseCase {
        return new DeleteOutingLabelUseCase(...this.labelDependencies());
    }

    createStarterOutingLabelsUseCase(): CreateStarterOutingLabelsUseCase {
        return new CreateStarterOutingLabelsUseCase(
            this.outingLabelRepository,
            this.starterLabels,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    locateOutingsUseCase(): LocateOutingsUseCase {
        return new LocateOutingsUseCase(
            this.unlocatedOutingRepository,
            this.unlocatedOutings,
        );
    }

    searchPlacesUseCase(): SearchPlacesUseCase {
        return new SearchPlacesUseCase(this.placeSearch);
    }

    setOutingPhotoUseCase(): SetOutingPhotoUseCase {
        return new SetOutingPhotoUseCase(...this.photoDependencies());
    }

    removeOutingPhotoUseCase(): RemoveOutingPhotoUseCase {
        return new RemoveOutingPhotoUseCase(...this.photoDependencies());
    }

    getOutingPhotoFileUseCase(): GetOutingPhotoFileUseCase {
        return new GetOutingPhotoFileUseCase(
            this.preconditions,
            this.photoFiles,
        );
    }

    setOutingMemoryPhotoUseCase(): SetOutingMemoryPhotoUseCase {
        return new SetOutingMemoryPhotoUseCase(...this.photoDependencies());
    }

    removeOutingMemoryPhotoUseCase(): RemoveOutingMemoryPhotoUseCase {
        return new RemoveOutingMemoryPhotoUseCase(...this.photoDependencies());
    }

    getOutingMemoryPhotoFileUseCase(): GetOutingMemoryPhotoFileUseCase {
        return new GetOutingMemoryPhotoFileUseCase(
            this.preconditions,
            this.photoFiles,
        );
    }

    previewOutingLinkUseCase(): PreviewOutingLinkUseCase {
        return new PreviewOutingLinkUseCase(this.linkReader);
    }

    setOutingPhotoFromLinkUseCase(): SetOutingPhotoFromLinkUseCase {
        return new SetOutingPhotoFromLinkUseCase(
            this.outingRepository,
            this.preconditions,
            this.linkReader,
            this.photoFiles,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    private photoDependencies() {
        return [
            this.outingRepository,
            this.preconditions,
            this.photoFiles,
            this.dateTimeProvider,
            this.eventPublishingService,
        ] as const;
    }

    private outingDependencies() {
        return [
            this.outingRepository,
            this.preconditions,
            this.dateTimeProvider,
            this.eventPublishingService,
        ] as const;
    }

    private labelDependencies() {
        return [
            this.outingLabelRepository,
            this.labelPreconditions,
            this.dateTimeProvider,
            this.eventPublishingService,
        ] as const;
    }
}
