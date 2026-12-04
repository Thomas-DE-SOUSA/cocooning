import {
    CreateGiftIdeaUseCase,
    DeleteGiftIdeaUseCase,
    EditGiftIdeaUseCase,
    GetGiftIdeaPhotoFileUseCase,
    GetGiftIdeaUseCase,
    ListMyGiftIdeasUseCase,
    MarkGiftIdeaPurchasedUseCase,
    PlanGiftIdeaUseCase,
    RemoveGiftIdeaPhotoUseCase,
    SetGiftIdeaPhotoFromLinkUseCase,
    SetGiftIdeaPhotoUseCase,
    UnplanGiftIdeaUseCase,
} from '@cocooning/couple-server-business-logic/wishlist';
import { giftIdeaUseCase } from './wishlist-gift-idea-use-case.factory';

const stateChange = <T>(
    token: new (
        ...args: ConstructorParameters<typeof PlanGiftIdeaUseCase>
    ) => T,
) =>
    giftIdeaUseCase(
        token,
        (d) => new token(d.repository, d.preconditions, d.clock),
    );

const photoChange = <T>(
    token: new (
        ...args: ConstructorParameters<typeof SetGiftIdeaPhotoUseCase>
    ) => T,
) =>
    giftIdeaUseCase(
        token,
        (d) => new token(d.repository, d.preconditions, d.photoFiles, d.clock),
    );

// « Mes idées », secret gift ideas (R13 to R16, decision 0067).
export const GIFT_IDEA_USE_CASES = [
    giftIdeaUseCase(
        ListMyGiftIdeasUseCase,
        (d) => new ListMyGiftIdeasUseCase(d.repository),
    ),
    giftIdeaUseCase(
        GetGiftIdeaUseCase,
        (d) => new GetGiftIdeaUseCase(d.preconditions),
    ),
    giftIdeaUseCase(
        CreateGiftIdeaUseCase,
        (d) => new CreateGiftIdeaUseCase(d.repository, d.clock),
    ),
    stateChange(EditGiftIdeaUseCase),
    stateChange(PlanGiftIdeaUseCase),
    stateChange(UnplanGiftIdeaUseCase),
    stateChange(MarkGiftIdeaPurchasedUseCase),
    photoChange(DeleteGiftIdeaUseCase),
    photoChange(SetGiftIdeaPhotoUseCase),
    photoChange(RemoveGiftIdeaPhotoUseCase),
    giftIdeaUseCase(
        SetGiftIdeaPhotoFromLinkUseCase,
        (d) =>
            new SetGiftIdeaPhotoFromLinkUseCase(
                d.repository,
                d.preconditions,
                d.linkReader,
                d.photoFiles,
                d.clock,
            ),
    ),
    giftIdeaUseCase(
        GetGiftIdeaPhotoFileUseCase,
        (d) => new GetGiftIdeaPhotoFileUseCase(d.preconditions, d.photoFiles),
    ),
];
