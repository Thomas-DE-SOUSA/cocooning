import {
    ClaimWishUseCase,
    CreateWishLabelUseCase,
    CreateWishUseCase,
    DeleteWishLabelUseCase,
    DeleteWishUseCase,
    EditWishLabelUseCase,
    EditWishUseCase,
    GetWishPhotoFileUseCase,
    GetWishUseCase,
    ListMyWishClaimsUseCase,
    ListMyWishesUseCase,
    ListPartnerWishesUseCase,
    ListWishLabelsUseCase,
    MarkWishClaimPurchasedUseCase,
    PreviewWishLinkUseCase,
    RemoveWishPhotoUseCase,
    RestoreWishUseCase,
    SetWishAsideUseCase,
    SetWishPhotoFromLinkUseCase,
    SetWishPhotoUseCase,
    UnclaimWishUseCase,
} from '@cocooning/couple-client-business-logic/wishlist';
import { createCoupleHttpConfig } from '../couple-http-config';
import type { SessionTokenProvider } from '../session/session-headers';
import { resolveWishLabelsEndpoints } from './endpoints/wish-labels.endpoints';
import { resolveWishlistEndpoints } from './endpoints/wishlist.endpoints';
import { ApiWishClaimsGateway } from './gateways/api-wish-claims.gateway';
import { ApiWishLabelsGateway } from './gateways/api-wish-labels.gateway';
import { ApiWishPhotosGateway } from './gateways/api-wish-photos.gateway';
import { ApiWishesGateway } from './gateways/api-wishes.gateway';
import {
    buildGiftIdeaUseCases,
    type GiftIdeaUseCases,
} from './gift-idea-use-cases';

export type WishlistModule = ReturnType<typeof buildUseCases> &
    GiftIdeaUseCases;

type Gateways = {
    readonly wishes: ApiWishesGateway;
    readonly photos: ApiWishPhotosGateway;
    readonly claims: ApiWishClaimsGateway;
    readonly labels: ApiWishLabelsGateway;
};

const buildUseCases = ({ wishes, photos, claims, labels }: Gateways) => ({
    listMyWishes: new ListMyWishesUseCase(wishes),
    listPartnerWishes: new ListPartnerWishesUseCase(wishes),
    getWish: new GetWishUseCase(wishes),
    createWish: new CreateWishUseCase(wishes),
    editWish: new EditWishUseCase(wishes),
    deleteWish: new DeleteWishUseCase(wishes),
    setWishAside: new SetWishAsideUseCase(wishes),
    restoreWish: new RestoreWishUseCase(wishes),
    setWishPhoto: new SetWishPhotoUseCase(photos),
    setWishPhotoFromLink: new SetWishPhotoFromLinkUseCase(photos),
    removeWishPhoto: new RemoveWishPhotoUseCase(photos),
    getWishPhotoFile: new GetWishPhotoFileUseCase(photos),
    previewWishLink: new PreviewWishLinkUseCase(photos),
    listMyWishClaims: new ListMyWishClaimsUseCase(claims),
    claimWish: new ClaimWishUseCase(claims),
    unclaimWish: new UnclaimWishUseCase(claims),
    markWishClaimPurchased: new MarkWishClaimPurchasedUseCase(claims),
    listWishLabels: new ListWishLabelsUseCase(labels),
    createWishLabel: new CreateWishLabelUseCase(labels),
    editWishLabel: new EditWishLabelUseCase(labels),
    deleteWishLabel: new DeleteWishLabelUseCase(labels),
});

// The gateways stay inside; getSessionToken is only called when a use case runs (decision 0036).
export function createWishlistModule(
    apiBaseUrl: string,
    timeoutMs: number,
    getSessionToken: SessionTokenProvider,
): WishlistModule {
    const httpConfig = createCoupleHttpConfig(timeoutMs);
    const endpoints = resolveWishlistEndpoints(apiBaseUrl);
    const labelEndpoints = resolveWishLabelsEndpoints(apiBaseUrl);
    const wishUseCases = buildUseCases({
        wishes: new ApiWishesGateway(endpoints, httpConfig, getSessionToken),
        photos: new ApiWishPhotosGateway(
            endpoints,
            httpConfig,
            getSessionToken,
        ),
        claims: new ApiWishClaimsGateway(
            endpoints,
            httpConfig,
            getSessionToken,
        ),
        labels: new ApiWishLabelsGateway(
            labelEndpoints,
            httpConfig,
            getSessionToken,
        ),
    });
    return {
        ...wishUseCases,
        ...buildGiftIdeaUseCases(apiBaseUrl, httpConfig, getSessionToken),
    };
}
