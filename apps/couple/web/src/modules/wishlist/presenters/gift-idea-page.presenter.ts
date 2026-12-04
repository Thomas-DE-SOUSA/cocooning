import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import {
    type GiftIdeaPage,
    GiftIdeaPageStepEnum,
    type GiftIdeaReading,
} from '../view-models/gift-idea-page.view-model';
import { WishlistViewEnum } from '../view-models/wishlist-screen.view-model';
import { presentCardLink, presentCardSpecs } from './card-details.presenter';
import { toGiftIdeaCard } from './gift-idea-card.presenter';
import { redirectOfRefusal } from './reading-refusal.presenter';
import { wishlistViewHref } from './wishlist-href.presenter';

const MY_IDEAS = wishlistViewHref(WishlistViewEnum.IDEAS);

function presentRefusal(error: ApiError): GiftIdeaPage {
    const redirectTo = redirectOfRefusal(error, MY_IDEAS);
    if (redirectTo !== null) return { redirectTo, viewModel: null };
    return {
        redirectTo: null,
        viewModel: {
            step: GiftIdeaPageStepEnum.UNAVAILABLE,
            error,
            backHref: MY_IDEAS,
        },
    };
}

// R13 to R16: my idea opened from « Mes idées » or « À offrir »; an idea gone, unknown or of the other partner (the API
// answers both NOT_FOUND) goes back to « Mes idées ».
export function presentGiftIdeaPage(reading: GiftIdeaReading): GiftIdeaPage {
    if (!reading.success) return presentRefusal(reading.error);
    const idea = reading.value;
    return {
        redirectTo: null,
        viewModel: {
            step: GiftIdeaPageStepEnum.GIFT_IDEA,
            giftIdea: {
                card: toGiftIdeaCard(idea),
                backHref: MY_IDEAS,
                specs: presentCardSpecs(idea),
                note: idea.note,
                link: presentCardLink(idea.link),
            },
        },
    };
}
