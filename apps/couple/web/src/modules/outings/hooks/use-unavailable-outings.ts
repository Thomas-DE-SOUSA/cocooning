import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';

// A list or a date that could not be read: why, and a way to read it again (decision 0036).
export function useUnavailableOutings(error: ApiError, retry: () => void) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return {
        title: t('unavailable.title'),
        description: describeApiResultError(error, t),
        retryLabel: t('unavailable.refresh'),
        retry,
    };
}
