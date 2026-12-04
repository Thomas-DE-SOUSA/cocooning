import { wishHeartCount } from '@cocooning/couple-client-business-logic/wishlist';
import type { GiftIdeaResponse } from '@cocooning/couple-contract/wishlist';
import type { GiftIdeaCard } from '../view-models/gift-idea-card.view-model';
import { WishTintEnum } from '../view-models/wish-card.view-model';
import { presentWishPrice } from './wish-card.presenter';
import { giftIdeaHref, giftIdeaPhotoSrc } from './wishlist-href.presenter';

// R14, R15: one of my ideas as a card or a row of « À offrir »; without label, it keeps the neutral tint (decision 0066).
export const toGiftIdeaCard = (idea: GiftIdeaResponse): GiftIdeaCard => ({
    giftIdeaId: idea.giftIdeaId,
    href: giftIdeaHref(idea.giftIdeaId),
    title: idea.title,
    price: presentWishPrice(idea.priceCents),
    desireLevel: idea.desireLevel,
    hearts: wishHeartCount(idea.desireLevel),
    tint: WishTintEnum.NEUTRAL,
    labelName: null,
    photoSrc: giftIdeaPhotoSrc(idea.giftIdeaId, idea.photoId),
    isSetAside: false,
    link: idea.link,
    size: idea.size,
    planned: idea.planned,
    purchased: idea.purchased,
});
