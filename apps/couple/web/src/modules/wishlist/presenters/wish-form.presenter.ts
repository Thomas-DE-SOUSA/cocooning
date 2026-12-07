import { toEuroText } from '@cocooning/couple-client-business-logic/shared';
import {
    type WishForm,
    type WishFormInput,
} from '@cocooning/couple-client-business-logic/wishlist';
import {
    LabelColorEnum,
    WishDesireLevelEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { WishLabelItem } from '../view-models/wish-label.view-model';

const textOf = (value: string | null): string => value ?? '';

// R2, R4: a new wish starts empty, « Très envie », without a label.
export const presentNewWish = (): WishFormInput => ({
    title: '',
    price: '',
    size: '',
    shoeSize: '',
    color: '',
    link: '',
    note: '',
    desireLevel: WishDesireLevelEnum.MEDIUM,
    labelId: null,
});

// The validated form sent as the fields hold it: the server action validates it again (core-frontend.md rule 14).
export const toWishFormValues = (form: WishForm): WishFormInput => ({
    title: form.title,
    price: toEuroText(form.price),
    size: textOf(form.size),
    shoeSize: textOf(form.shoeSize),
    color: textOf(form.color),
    link: textOf(form.link),
    note: textOf(form.note),
    desireLevel: form.desireLevel,
    labelId: form.labelId,
});

const PALETTE = Object.values(LabelColorEnum);

// R6: a new label starts on the first colour the couple does not use yet, the first of the palette when all are taken.
export function presentNewWishLabel(labels: readonly WishLabelItem[]) {
    const used = new Set(labels.map(({ color }) => color));
    const [firstFree = LabelColorEnum.SAGE] = PALETTE.filter(
        (color) => !used.has(color),
    );
    return { name: '', color: firstFree };
}
