import type { WishLabelForm } from '@cocooning/couple-client-business-logic/wishlist';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { toast } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import type { WishSheetGateway } from '../gateways/ports/wish-sheet.gateway';
import { resolveWishCommandFailureFollowUp } from '../presenters/wish-command-failure.presenter';
import { WishCommandFailureFollowUpEnum as FollowUp } from '../view-models/wish-command.view-model';
import type { WishLabelItem } from '../view-models/wish-label.view-model';

// R6: a new label from the wish sheet; the 21st label (WISH_LABEL_LIMIT_REACHED) is only said, the sheet stays open.
export function useWishLabelCreation(
    gateway: WishSheetGateway,
    onCreated: (label: WishLabelItem) => void,
) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const router = useRouter();
    const [isCreating, startTransition] = useTransition();
    const create = (form: WishLabelForm) =>
        startTransition(async () => {
            const label = await gateway.createLabel(form);
            if (label.success) {
                toast.success(t('toast.labelCreated'));
                onCreated(label.value);
                return;
            }
            toast.error(t('toast.labelCreateFailed'), {
                description: describeApiResultError(label.error, t),
            });
            if (
                resolveWishCommandFailureFollowUp(label.error) ===
                FollowUp.SIGN_IN
            ) {
                router.replace(WebRouterEnum.ACCOUNT_SIGN_IN);
            }
        });
    return { isCreating, create };
}
