import { WishlistCoupleGuardService } from '../../application/services/wishlist-couple-guard.service';
import { ClaimWishUseCase } from '../../application/use-cases/claim-wish.use-case';
import { CreateWishLabelUseCase } from '../../application/use-cases/create-wish-label.use-case';
import { CreateWishUseCase } from '../../application/use-cases/create-wish.use-case';
import { DeleteWishLabelUseCase } from '../../application/use-cases/delete-wish-label.use-case';
import { DeleteWishUseCase } from '../../application/use-cases/delete-wish.use-case';
import { EditWishLabelUseCase } from '../../application/use-cases/edit-wish-label.use-case';
import { EditWishUseCase } from '../../application/use-cases/edit-wish.use-case';
import { GetWishPhotoFileUseCase } from '../../application/use-cases/get-wish-photo-file.use-case';
import { GetWishUseCase } from '../../application/use-cases/get-wish.use-case';
import { ListMyWishClaimsUseCase } from '../../application/use-cases/list-my-wish-claims.use-case';
import { ListMyWishesUseCase } from '../../application/use-cases/list-my-wishes.use-case';
import { ListPartnerWishesUseCase } from '../../application/use-cases/list-partner-wishes.use-case';
import { ListWishLabelsUseCase } from '../../application/use-cases/list-wish-labels.use-case';
import { MarkWishClaimPurchasedUseCase } from '../../application/use-cases/mark-wish-claim-purchased.use-case';
import { PreviewWishLinkUseCase } from '../../application/use-cases/preview-wish-link.use-case';
import { RemoveWishPhotoUseCase } from '../../application/use-cases/remove-wish-photo.use-case';
import { RestoreWishUseCase } from '../../application/use-cases/restore-wish.use-case';
import { SetWishPhotoFromLinkUseCase } from '../../application/use-cases/set-wish-photo-from-link.use-case';
import { SetWishPhotoUseCase } from '../../application/use-cases/set-wish-photo.use-case';
import { SetWishAsideUseCase } from '../../application/use-cases/set-wish-aside.use-case';
import { UnclaimWishUseCase } from '../../application/use-cases/unclaim-wish.use-case';
import { WishlistTestFakes } from './wishlist-test.fakes';

// Wires the use cases as the API does; configures the process-wide UUID generator: call `WishId.resetForTests()` in afterEach.
export class WishlistTestContext extends WishlistTestFakes {
    wishlistCoupleGuardService(): WishlistCoupleGuardService {
        return new WishlistCoupleGuardService(this.pairedCoupleProvider);
    }

    listMyWishesUseCase(): ListMyWishesUseCase {
        return new ListMyWishesUseCase(this.wishRepository);
    }

    listPartnerWishesUseCase(): ListPartnerWishesUseCase {
        return new ListPartnerWishesUseCase(
            this.wishRepository,
            this.wishClaimRepository,
        );
    }

    getWishUseCase(): GetWishUseCase {
        return new GetWishUseCase(this.preconditions, this.wishClaimRepository);
    }

    createWishUseCase(): CreateWishUseCase {
        return new CreateWishUseCase(
            this.wishRepository,
            this.labelPreconditions,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    editWishUseCase(): EditWishUseCase {
        return new EditWishUseCase(
            this.wishRepository,
            this.preconditions,
            this.labelPreconditions,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    setWishAsideUseCase(): SetWishAsideUseCase {
        return new SetWishAsideUseCase(...this.statusDependencies());
    }

    restoreWishUseCase(): RestoreWishUseCase {
        return new RestoreWishUseCase(...this.statusDependencies());
    }

    deleteWishUseCase(): DeleteWishUseCase {
        return new DeleteWishUseCase(
            this.wishRepository,
            this.preconditions,
            this.wishClaimRepository,
            this.unitOfWork,
            this.photoFiles,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    setWishPhotoUseCase(): SetWishPhotoUseCase {
        return new SetWishPhotoUseCase(...this.photoDependencies());
    }

    setWishPhotoFromLinkUseCase(): SetWishPhotoFromLinkUseCase {
        return new SetWishPhotoFromLinkUseCase(
            this.wishRepository,
            this.preconditions,
            this.wishLinkReader,
            this.photoFiles,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    removeWishPhotoUseCase(): RemoveWishPhotoUseCase {
        return new RemoveWishPhotoUseCase(...this.photoDependencies());
    }

    getWishPhotoFileUseCase(): GetWishPhotoFileUseCase {
        return new GetWishPhotoFileUseCase(this.preconditions, this.photoFiles);
    }

    previewWishLinkUseCase(): PreviewWishLinkUseCase {
        return new PreviewWishLinkUseCase(this.wishLinkReader);
    }

    claimWishUseCase(): ClaimWishUseCase {
        return new ClaimWishUseCase(
            this.wishClaimRepository,
            this.preconditions,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    unclaimWishUseCase(): UnclaimWishUseCase {
        return new UnclaimWishUseCase(
            this.wishClaimRepository,
            this.claimPreconditions,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    markWishClaimPurchasedUseCase(): MarkWishClaimPurchasedUseCase {
        return new MarkWishClaimPurchasedUseCase(
            this.wishClaimRepository,
            this.claimPreconditions,
            this.preconditions,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    listMyWishClaimsUseCase(): ListMyWishClaimsUseCase {
        return new ListMyWishClaimsUseCase(this.claimedWishes);
    }

    listWishLabelsUseCase(): ListWishLabelsUseCase {
        return new ListWishLabelsUseCase(this.wishLabelRepository);
    }

    createWishLabelUseCase(): CreateWishLabelUseCase {
        return new CreateWishLabelUseCase(...this.labelDependencies());
    }

    editWishLabelUseCase(): EditWishLabelUseCase {
        return new EditWishLabelUseCase(...this.labelDependencies());
    }

    deleteWishLabelUseCase(): DeleteWishLabelUseCase {
        return new DeleteWishLabelUseCase(
            this.wishLabelRepository,
            this.wishRepository,
            this.labelPreconditions,
            this.unitOfWork,
            this.dateTimeProvider,
            this.eventPublishingService,
        );
    }

    private statusDependencies() {
        return [
            this.wishRepository,
            this.preconditions,
            this.wishClaimRepository,
            this.dateTimeProvider,
            this.eventPublishingService,
        ] as const;
    }

    private photoDependencies() {
        return [
            this.wishRepository,
            this.preconditions,
            this.photoFiles,
            this.dateTimeProvider,
            this.eventPublishingService,
        ] as const;
    }

    private labelDependencies() {
        return [
            this.wishLabelRepository,
            this.labelPreconditions,
            this.dateTimeProvider,
            this.eventPublishingService,
        ] as const;
    }
}
