import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { GROCERIES_NAMESPACE } from '../data/groceries-i18n-namespace';

// The groceries could not be read: why, and a way to read the page again (decision 0036).
export function useUnavailableGroceries(error: ApiError) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const router = useRouter();
    return {
        title: t('unavailable.title'),
        description: describeApiResultError(error, t),
        retryLabel: t('unavailable.refresh'),
        retry: () => router.refresh(),
    };
}
