import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import type { ApiRefusal } from '../../../shared/api-refusal';

// R20: the seconds the API still makes the partner wait before the next urgent alert; null for any other refusal.
export const urgentAlertSecondsLeftOf = (
    refusal: ApiRefusal,
): number | null => {
    if (
        refusal.backendCode !== MessagingExceptionCodeEnum.URGENT_ALERT_TOO_SOON
    )
        return null;
    const secondsLeft = refusal.context?.['secondsLeft'];
    return typeof secondsLeft === 'number' ? secondsLeft : null;
};
