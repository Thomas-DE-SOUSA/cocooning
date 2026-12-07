import type { HttpRequestConfig } from '@cocooning/client-infrastructure/shared/http';
import {
    GetOutingMemoryPhotoFileUseCase,
    GetOutingPhotoFileUseCase,
    PreviewOutingLinkUseCase,
    RemoveOutingMemoryPhotoUseCase,
    RemoveOutingPhotoUseCase,
    SearchPlacesUseCase,
    SetOutingMemoryPhotoUseCase,
    SetOutingPhotoFromLinkUseCase,
    SetOutingPhotoUseCase,
} from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { SessionTokenProvider } from '../session/session-headers';
import { resolveOutingPhotosEndpoints } from './endpoints/outing-photos.endpoints';
import { ApiOutingMemoryPhotosGateway } from './gateways/api-outing-memory-photos.gateway';
import { ApiOutingPhotosGateway } from './gateways/api-outing-photos.gateway';
import { ApiOutingPlacesGateway } from './gateways/api-outing-places.gateway';

export type OutingPhotoUseCases = ReturnType<typeof buildOutingPhotoUseCases>;

// Lot B of decision 0069: the places found, « Remplir » and the photos of a date and of a memory.
export function buildOutingPhotoUseCases(
    apiBaseUrl: string,
    httpConfig: HttpRequestConfig<ApiError>,
    getSessionToken: SessionTokenProvider,
) {
    const endpoints = resolveOutingPhotosEndpoints(apiBaseUrl);
    const places = new ApiOutingPlacesGateway(
        endpoints,
        httpConfig,
        getSessionToken,
    );
    const photos = new ApiOutingPhotosGateway(
        endpoints,
        httpConfig,
        getSessionToken,
    );
    const memoryPhotos = new ApiOutingMemoryPhotosGateway(
        endpoints,
        httpConfig,
        getSessionToken,
    );
    return {
        searchPlaces: new SearchPlacesUseCase(places),
        previewOutingLink: new PreviewOutingLinkUseCase(photos),
        setOutingPhoto: new SetOutingPhotoUseCase(photos),
        setOutingPhotoFromLink: new SetOutingPhotoFromLinkUseCase(photos),
        removeOutingPhoto: new RemoveOutingPhotoUseCase(photos),
        getOutingPhotoFile: new GetOutingPhotoFileUseCase(photos),
        setOutingMemoryPhoto: new SetOutingMemoryPhotoUseCase(memoryPhotos),
        removeOutingMemoryPhoto: new RemoveOutingMemoryPhotoUseCase(
            memoryPhotos,
        ),
        getOutingMemoryPhotoFile: new GetOutingMemoryPhotoFileUseCase(
            memoryPhotos,
        ),
    };
}
