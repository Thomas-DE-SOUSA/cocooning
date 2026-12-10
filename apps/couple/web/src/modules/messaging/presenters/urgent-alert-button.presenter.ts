import {
    type UrgentAlertButton,
    UrgentAlertButtonStepEnum,
    type UrgentAlertDeliveryKey,
    UrgentAlertDeliveryKeyEnum,
} from '../view-models/urgent-alert.view-model';

// R20: sending first, then the seconds still to wait, else ready for one touch.
export const presentUrgentAlertButton = (
    isSending: boolean,
    secondsLeft: number,
): UrgentAlertButton => {
    if (isSending) return { step: UrgentAlertButtonStepEnum.SENDING };
    if (secondsLeft > 0)
        return { step: UrgentAlertButtonStepEnum.WAITING, secondsLeft };
    return { step: UrgentAlertButtonStepEnum.READY };
};

// R19: the button is also a test, so it says when no phone of the partner was reached.
export const urgentAlertDeliveryKeyOf = (
    deliveredCount: number,
): UrgentAlertDeliveryKey =>
    deliveredCount === 0
        ? UrgentAlertDeliveryKeyEnum.NONE
        : UrgentAlertDeliveryKeyEnum.REACHED;
