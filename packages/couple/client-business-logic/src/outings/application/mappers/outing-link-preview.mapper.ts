import type { OutingLinkPreviewResponse } from '@cocooning/couple-contract/outings';
import type { OutingFormInput } from '../schemas/outing-form.zod';

export type OutingLinkFill = {
    readonly form: OutingFormInput;
    readonly imageUrl: string | null;
};

const isBlank = (typed: string): boolean => typed.trim() === '';

const nameOf = (
    form: OutingFormInput,
    preview: OutingLinkPreviewResponse,
): string =>
    isBlank(form.name) && preview.name !== null ? preview.name : form.name;

const addressOf = (
    form: OutingFormInput,
    preview: OutingLinkPreviewResponse,
): Pick<OutingFormInput, 'address' | 'countryCode'> =>
    isBlank(form.address) && preview.address !== null
        ? { address: preview.address, countryCode: preview.countryCode }
        : { address: form.address, countryCode: form.countryCode ?? null };

// R6: « Remplir » fills only what the partner left empty, never a field already typed; the page's country goes with
// its address. The image is kept aside: it becomes the photo once the date is saved (SetOutingPhotoFromLinkUseCase).
export const mergeOutingLinkPreview = (
    form: OutingFormInput,
    preview: OutingLinkPreviewResponse,
): OutingLinkFill => ({
    form: {
        ...form,
        name: nameOf(form, preview),
        ...addressOf(form, preview),
        priceRange: form.priceRange ?? preview.priceRange,
    },
    imageUrl: preview.imageUrl,
});
