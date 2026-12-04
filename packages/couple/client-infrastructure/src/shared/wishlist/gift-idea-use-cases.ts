import type { HttpRequestConfig } from '@cocooning/client-infrastructure/shared/http';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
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
} from '@cocooning/couple-client-business-logic/wishlist';
import type { SessionTokenProvider } from '../session/session-headers';
import { resolveGiftIdeasEndpoints } from './endpoints/gift-ideas.endpoints';
import { ApiGiftIdeaPhotosGateway } from './gateways/api-gift-idea-photos.gateway';
import { ApiGiftIdeasGateway } from './gateways/api-gift-ideas.gateway';

export type GiftIdeaUseCases = ReturnType<typeof buildGiftIdeaUseCases>;

// « Mes idées » (decision 0067), the part of the wishlist module that only the author of an idea ever calls.
export function buildGiftIdeaUseCases(
    apiBaseUrl: string,
    httpConfig: HttpRequestConfig<ApiError>,
    getSessionToken: SessionTokenProvider,
) {
    const endpoints = resolveGiftIdeasEndpoints(apiBaseUrl);
    const ideas = new ApiGiftIdeasGateway(
        endpoints,
        httpConfig,
        getSessionToken,
    );
    const photos = new ApiGiftIdeaPhotosGateway(
        endpoints,
        httpConfig,
        getSessionToken,
    );
    return {
        listMyGiftIdeas: new ListMyGiftIdeasUseCase(ideas),
        getGiftIdea: new GetGiftIdeaUseCase(ideas),
        createGiftIdea: new CreateGiftIdeaUseCase(ideas),
        editGiftIdea: new EditGiftIdeaUseCase(ideas),
        deleteGiftIdea: new DeleteGiftIdeaUseCase(ideas),
        planGiftIdea: new PlanGiftIdeaUseCase(ideas),
        unplanGiftIdea: new UnplanGiftIdeaUseCase(ideas),
        markGiftIdeaPurchased: new MarkGiftIdeaPurchasedUseCase(ideas),
        setGiftIdeaPhoto: new SetGiftIdeaPhotoUseCase(photos),
        setGiftIdeaPhotoFromLink: new SetGiftIdeaPhotoFromLinkUseCase(photos),
        removeGiftIdeaPhoto: new RemoveGiftIdeaPhotoUseCase(photos),
        getGiftIdeaPhotoFile: new GetGiftIdeaPhotoFileUseCase(photos),
    };
}
