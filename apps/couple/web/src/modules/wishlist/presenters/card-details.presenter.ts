import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import {
    type CardLink,
    type CardSpecs,
    WishSpecEnum,
} from '../view-models/wish-page.view-model';

const LEADING_WWW = /^www\./;

// R2, R14: the shop of a wish or an idea, named by its domain without « www. ».
export const presentCardLink = (link: string | null): CardLink => {
    if (link === null || !URL.canParse(link)) return null;
    return {
        href: link,
        domain: new URL(link).hostname.replace(LEADING_WWW, ''),
    };
};

// R2, R14: pointure, taille, couleur side by side; null when none is given.
export const presentCardSpecs = (
    card: Pick<WishResponse, 'shoeSize' | 'size' | 'color'>,
): CardSpecs => {
    const specs = [
        { spec: WishSpecEnum.SHOE_SIZE, value: card.shoeSize },
        { spec: WishSpecEnum.SIZE, value: card.size },
        { spec: WishSpecEnum.COLOR, value: card.color },
    ];
    return specs.every(({ value }) => value === null) ? null : specs;
};
