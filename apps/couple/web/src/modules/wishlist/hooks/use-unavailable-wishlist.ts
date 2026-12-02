import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';

// A list or a wish that could not be read: why, and a way to read it again (decision 0036).
export function useUnavailableWishlist(error: ApiError, retry: () => void) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return {
        title: t('unavailable.title'),
        description: describeApiResultError(error, t),
        retryLabel: t('unavailable.refresh'),
        retry,
    };
}
