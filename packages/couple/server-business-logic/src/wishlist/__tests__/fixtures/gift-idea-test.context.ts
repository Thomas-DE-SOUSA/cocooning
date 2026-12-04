import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { CreateGiftIdeaUseCase } from '../../application/use-cases/create-gift-idea.use-case';
import { DeleteGiftIdeaUseCase } from '../../application/use-cases/delete-gift-idea.use-case';
import { EditGiftIdeaUseCase } from '../../application/use-cases/edit-gift-idea.use-case';
import { GetGiftIdeaPhotoFileUseCase } from '../../application/use-cases/get-gift-idea-photo-file.use-case';
import { GetGiftIdeaUseCase } from '../../application/use-cases/get-gift-idea.use-case';
import { ListMyGiftIdeasUseCase } from '../../application/use-cases/list-my-gift-ideas.use-case';
import { MarkGiftIdeaPurchasedUseCase } from '../../application/use-cases/mark-gift-idea-purchased.use-case';
import { PlanGiftIdeaUseCase } from '../../application/use-cases/plan-gift-idea.use-case';
import { RemoveGiftIdeaPhotoUseCase } from '../../application/use-cases/remove-gift-idea-photo.use-case';
import { SetGiftIdeaPhotoFromLinkUseCase } from '../../application/use-cases/set-gift-idea-photo-from-link.use-case';
import { SetGiftIdeaPhotoUseCase } from '../../application/use-cases/set-gift-idea-photo.use-case';
import { UnplanGiftIdeaUseCase } from '../../application/use-cases/unplan-gift-idea.use-case';
import { GiftIdea } from '../../domain/models/gift-idea.aggregate';
import { GiftIdeaPhotoFileService } from '../../domain/services/gift-idea-photo-file.service';
import { GiftIdeaPreconditionService } from '../../domain/services/gift-idea-precondition.service';
import {
    type GiftIdeaDetailsInput,
    createGiftIdeaDetails,
} from '../../domain/value-objects/gift-idea-details';
import { GiftIdeaInMemoryRepository } from '../secondary/adapters/gift-idea-in-memory.repository';
import { SCARF_IDEA } from './gift-idea-test.data';
import { WishlistTestFakes } from './wishlist-test.fakes';

type GiftIdeaState = { readonly planned: boolean; readonly purchased: boolean };

// The gift ideas wired as the API does, on the fakes of the wishlist; call `WishId.resetForTests()` in afterEach.
export class GiftIdeaTestContext extends WishlistTestFakes {
    readonly giftIdeaRepository = new GiftIdeaInMemoryRepository();
    private readonly ideaPreconditions = new GiftIdeaPreconditionService(
        this.giftIdeaRepository,
    );
    private readonly ideaPhotoFiles = new GiftIdeaPhotoFileService(
        this.fileStorage,
    );

    // An idea of the giver, as if already in the database, planned and purchased as asked.
    givenGiftIdeaOf(
        context: ExecutionContext,
        details: Partial<GiftIdeaDetailsInput> = {},
        { planned, purchased }: GiftIdeaState = {
            planned: false,
            purchased: false,
        },
    ): GiftIdea {
        const giftIdea = GiftIdea.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                details: createGiftIdeaDetails({ ...SCARF_IDEA, ...details }),
            },
            this.dateTimeProvider.now(),
        );
        if (planned) giftIdea.plan(this.dateTimeProvider.now());
        if (purchased)
            giftIdea.markPurchased(true, this.dateTimeProvider.now());
        this.giftIdeaRepository.seed(giftIdea);
        return giftIdea;
    }

    listMyGiftIdeasUseCase(): ListMyGiftIdeasUseCase {
        return new ListMyGiftIdeasUseCase(this.giftIdeaRepository);
    }

    getGiftIdeaUseCase(): GetGiftIdeaUseCase {
        return new GetGiftIdeaUseCase(this.ideaPreconditions);
    }

    createGiftIdeaUseCase(): CreateGiftIdeaUseCase {
        return new CreateGiftIdeaUseCase(
            this.giftIdeaRepository,
            this.dateTimeProvider,
        );
    }

    editGiftIdeaUseCase(): EditGiftIdeaUseCase {
        return new EditGiftIdeaUseCase(...this.stateDependencies());
    }

    planGiftIdeaUseCase(): PlanGiftIdeaUseCase {
        return new PlanGiftIdeaUseCase(...this.stateDependencies());
    }

    unplanGiftIdeaUseCase(): UnplanGiftIdeaUseCase {
        return new UnplanGiftIdeaUseCase(...this.stateDependencies());
    }

    markGiftIdeaPurchasedUseCase(): MarkGiftIdeaPurchasedUseCase {
        return new MarkGiftIdeaPurchasedUseCase(...this.stateDependencies());
    }

    deleteGiftIdeaUseCase(): DeleteGiftIdeaUseCase {
        return new DeleteGiftIdeaUseCase(...this.photoDependencies());
    }

    setGiftIdeaPhotoUseCase(): SetGiftIdeaPhotoUseCase {
        return new SetGiftIdeaPhotoUseCase(...this.photoDependencies());
    }

    setGiftIdeaPhotoFromLinkUseCase(): SetGiftIdeaPhotoFromLinkUseCase {
        return new SetGiftIdeaPhotoFromLinkUseCase(
            this.giftIdeaRepository,
            this.ideaPreconditions,
            this.wishLinkReader,
            this.ideaPhotoFiles,
            this.dateTimeProvider,
        );
    }

    removeGiftIdeaPhotoUseCase(): RemoveGiftIdeaPhotoUseCase {
        return new RemoveGiftIdeaPhotoUseCase(...this.photoDependencies());
    }

    getGiftIdeaPhotoFileUseCase(): GetGiftIdeaPhotoFileUseCase {
        return new GetGiftIdeaPhotoFileUseCase(
            this.ideaPreconditions,
            this.ideaPhotoFiles,
        );
    }

    private stateDependencies() {
        return [
            this.giftIdeaRepository,
            this.ideaPreconditions,
            this.dateTimeProvider,
        ] as const;
    }

    private photoDependencies() {
        return [
            this.giftIdeaRepository,
            this.ideaPreconditions,
            this.ideaPhotoFiles,
            this.dateTimeProvider,
        ] as const;
    }
}
