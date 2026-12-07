import {
    type OutingForm,
    type OutingFormInput,
    type OutingLabelForm,
    type PlaceFormFields,
    toOutingFormInput,
} from '@cocooning/couple-client-business-logic/outings';
import { toEuroText } from '@cocooning/couple-client-business-logic/shared';
import type {
    OutingLabelResponse,
    OutingResponse,
} from '@cocooning/couple-contract/outings';
import {
    LabelColorEnum,
    type OutingVisibility,
    OutingStatusEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    OutingSheetModeEnum,
    type OutingSheetTarget,
} from '../view-models/outing-sheet.view-model';
import { outingPhotoSrc } from './outings-href.presenter';

const EMPTY_OUTING: OutingFormInput = {
    labelId: '',
    name: '',
    address: '',
    countryCode: null,
    latitude: null,
    longitude: null,
    priceRange: null,
    fixedPrice: '',
    cuisine: '',
    link: '',
    note: '',
};

// R1, R9: a new date, « Pour nous deux » from « Nos dates », « Rien que pour moi » from « Mes dates », filled by the
// place chosen in the search, or by its name alone (« Remplir à la main »).
export const presentNewOuting = (
    visibility: OutingVisibility,
    filled: Partial<PlaceFormFields>,
): OutingSheetTarget => ({
    mode: OutingSheetModeEnum.CREATE,
    formInput: { ...EMPTY_OUTING, ...filled, visibility },
});

// R2, R3, R13: a date written back in its sheet; only its author may make it private, and never once done.
export const presentOutingEdition = (
    outing: OutingResponse,
): OutingSheetTarget => ({
    mode: OutingSheetModeEnum.EDIT,
    outingId: outing.outingId,
    formInput: toOutingFormInput(outing),
    visibility: outing.visibility,
    canMakePrivate:
        outing.isOwner && outing.status === OutingStatusEnum.PLANNED,
    photoSrc: outingPhotoSrc(outing.outingId, outing.photoId),
});

const textOf = (value: string | null): string => value ?? '';

// The validated form sent as the fields hold it: the server action validates it again (core-frontend.md rule 14).
export const toOutingFormValues = (form: OutingForm): OutingFormInput => ({
    ...form,
    address: textOf(form.address),
    fixedPrice: toEuroText(form.fixedPrice),
    cuisine: textOf(form.cuisine),
    link: textOf(form.link),
    note: textOf(form.note),
});

const PALETTE = Object.values(LabelColorEnum);

// R7: a new label starts on the first colour the couple does not use yet, the first of the palette when all are taken.
export function presentNewOutingLabel(
    labels: readonly OutingLabelResponse[],
): OutingLabelForm {
    const used = new Set(labels.map(({ color }) => color));
    const [firstFree = LabelColorEnum.SAGE] = PALETTE.filter(
        (color) => !used.has(color),
    );
    return { name: '', color: firstFree };
}
