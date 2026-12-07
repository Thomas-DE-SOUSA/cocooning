import type {
    CreateOutingRequest,
    EditOutingRequest,
} from '@cocooning/couple-contract/outings';
import {
    type OutingLabelKind,
    OutingLabelKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { OutingForm } from '../schemas/outing-form.zod';

// R3 to R5: the details go whole to the API, the fixed price already in cents. A cuisine typed before the label
// changed from Restaurant stays out of the request: only a Restaurant has one, the API would refuse it.
export const toOutingDetailsRequest = (
    form: OutingForm,
    labelKind: OutingLabelKind,
): EditOutingRequest => ({
    labelId: form.labelId,
    name: form.name,
    address: form.address,
    countryCode: form.countryCode,
    latitude: form.latitude,
    longitude: form.longitude,
    priceRange: form.priceRange,
    fixedPriceCents: form.fixedPrice,
    cuisine: labelKind === OutingLabelKindEnum.RESTAURANT ? form.cuisine : null,
    link: form.link,
    note: form.note,
});

// R1: a new date, « Pour nous deux » or « Rien que pour moi » chosen in the form.
export const toCreateOutingRequest = (
    form: OutingForm,
    labelKind: OutingLabelKind,
): CreateOutingRequest => ({
    ...toOutingDetailsRequest(form, labelKind),
    visibility: form.visibility,
});
