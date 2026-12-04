import { toWishPriceText } from '@cocooning/couple-client-business-logic/wishlist';
import type { WishLinkPreviewResponse } from '@cocooning/couple-contract/wishlist';
import { toast } from '@cocooning/design-system';
import { useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import type { CardSheetGateway } from '../gateways/ports/card-sheet.gateway';
import type { WishFormState } from '../view-models/wish-form-state.view-model';

type Options = {
    readonly gateway: CardSheetGateway;
    readonly form: WishFormState;
    readonly onImage: (imageUrl: string) => void;
};

const FILLED = { shouldDirty: true, shouldValidate: true } as const;

// R3: « Remplir » reads the page of the link and fills what it found; nothing is saved, everything stays editable.
export function useWishLinkFill({ gateway, form, onImage }: Options) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const [isFilling, startTransition] = useTransition();
    const fillFrom = (preview: WishLinkPreviewResponse) => {
        if (preview.title !== null)
            form.setValue('title', preview.title, FILLED);
        if (preview.priceCents !== null) {
            form.setValue('price', toWishPriceText(preview.priceCents), FILLED);
        }
        if (preview.imageUrl !== null) onImage(preview.imageUrl);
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
