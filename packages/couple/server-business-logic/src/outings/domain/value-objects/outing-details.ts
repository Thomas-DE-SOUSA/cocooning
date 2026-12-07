import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    type OutingLabelKind,
    OutingLabelKindEnum,
    type OutingPriceRange,
} from '@cocooning/couple-shared-kernel/enums';
import {
    OUTING_CUISINE_MAX_LENGTH,
    OUTING_NOTE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { OutingsException } from '../exceptions/outings.exception';
import { resolveOutingArea } from '../services/outing-area.resolver';
import { toOptionalOutingText } from './optional-outing-text';
import { OutingAddress } from './outing-address.vo';
import type { OutingArea } from './outing-area.vo';
import { OutingFixedPrice } from './outing-fixed-price.vo';
import { OutingLink } from './outing-link.vo';
import { OutingName } from './outing-name.vo';
import { OutingPosition } from './outing-position.vo';

// What a partner types in the date form, before validation.
export type OutingDetailsInput = {
    readonly name: string;
    readonly labelId: string;
    readonly address: string | null;
    readonly countryCode: string | null;
    readonly priceRange: OutingPriceRange | null;
    readonly fixedPriceCents: number | null;
    readonly cuisine: string | null;
    readonly link: string | null;
    readonly note: string | null;
    readonly latitude: number | null;
    readonly longitude: number | null;
};

export type OutingDetails = {
    readonly name: OutingName;
    readonly labelId: string;
    readonly address: OutingAddress | null;
    readonly area: OutingArea | null;
    readonly priceRange: OutingPriceRange | null;
    readonly fixedPrice: OutingFixedPrice | null;
    readonly cuisine: string | null;
    readonly link: OutingLink | null;
    readonly note: string | null;
    readonly position: OutingPosition | null;
};

// R5: only a date of the Restaurant label has a cuisine.
const toCuisine = (
    raw: string | null,
    labelKind: OutingLabelKind,
): string | null => {
    const cuisine = toOptionalOutingText(raw, {
        max: OUTING_CUISINE_MAX_LENGTH,
        code: OutingsExceptionCodeEnum.OUTING_CUISINE_INVALID,
        message: 'Invalid outing cuisine',
    });
    if (cuisine === null || labelKind === OutingLabelKindEnum.RESTAURANT)
        return cuisine;
    throw new OutingsException({
        code: OutingsExceptionCodeEnum.OUTING_CUISINE_NOT_ALLOWED,
        message: 'Only a restaurant has a cuisine',
    });
};

// R3 to R5, R10, decision 0069: the same checks at creation and at each edit; the use case loads the couple's label first (R7).
export const createOutingDetails = (
    input: OutingDetailsInput,
    labelKind: OutingLabelKind,
): OutingDetails => {
    const address = OutingAddress.create(input.address, input.countryCode);
    return {
        name: OutingName.create(input.name),
        labelId: input.labelId,
        address,
        area: resolveOutingArea(address),
        priceRange: input.priceRange,
        fixedPrice: OutingFixedPrice.create(input.fixedPriceCents),
        cuisine: toCuisine(input.cuisine, labelKind),
        link: OutingLink.create(input.link),
        note: toOptionalOutingText(input.note, {
            max: OUTING_NOTE_MAX_LENGTH,
            code: OutingsExceptionCodeEnum.OUTING_NOTE_INVALID,
            message: 'Invalid outing note',
        }),
        position: OutingPosition.create(input.latitude, input.longitude),
    };
};
