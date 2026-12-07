import { mergeOutingLinkPreview } from '@cocooning/couple-client-business-logic/outings';
import type { OutingLinkPreviewResponse } from '@cocooning/couple-contract/outings';
import { toast } from '@cocooning/design-system';
import { useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import type { OutingSheetGateway } from '../gateways/ports/outing-sheet.gateway';
import type { OutingFormState } from '../view-models/outing-form-state.view-model';

type Options = {
    readonly gateway: OutingSheetGateway;
    readonly form: OutingFormState;
    readonly onImage: (imageUrl: string) => void;
};

const FILLED = { shouldDirty: true, shouldValidate: true } as const;
const FILLED_FIELDS = ['name', 'address', 'countryCode', 'priceRange'] as const;

// R6: « Remplir » reads the page of the link and fills only what is still empty; nothing is saved, the image waits for
// the save of the date.
export function useOutingLinkFill({ gateway, form, onImage }: Options) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const [isFilling, startTransition] = useTransition();
    const fillFrom = (preview: OutingLinkPreviewResponse) => {
        const typed = form.getValues();
        const merged = mergeOutingLinkPreview(typed, preview);
        for (const field of FILLED_FIELDS) {
            if (merged.form[field] !== typed[field]) {
                form.setValue(field, merged.form[field], FILLED);
            }
        }
        if (merged.imageUrl !== null) onImage(merged.imageUrl);
        const isEmpty = Object.values(preview).every((value) => value === null);
        if (isEmpty) toast.info(t('fill.nothing'));
    };
    const fill = async () => {
        if (!(await form.trigger('link'))) return;
        const link = form.getValues('link').trim();
        if (link === '') {
            form.setError('link', { message: t('fill.needLink') });
            return;
        }
        startTransition(async () => {
            const preview = await gateway.previewLink(link);
            if (preview.success) {
                fillFrom(preview.value);
                return;
            }
            toast.error(t('fill.failed'), {
                description: describeApiResultError(preview.error, t),
            });
        });
    };
    return { isFilling, fill };
}
