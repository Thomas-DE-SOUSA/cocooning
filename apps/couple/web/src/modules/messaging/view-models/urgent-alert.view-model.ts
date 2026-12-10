// R19, R20: the button Urgence, ready, sending, or counting the wait down.
export const UrgentAlertButtonStepEnum = {
    READY: 'READY',
    SENDING: 'SENDING',
    WAITING: 'WAITING',
} as const;

export type UrgentAlertButtonStep =
    (typeof UrgentAlertButtonStepEnum)[keyof typeof UrgentAlertButtonStepEnum];

export type UrgentAlertButton =
    | { readonly step: typeof UrgentAlertButtonStepEnum.READY }
    | { readonly step: typeof UrgentAlertButtonStepEnum.SENDING }
    | {
          readonly step: typeof UrgentAlertButtonStepEnum.WAITING;
          readonly secondsLeft: number;
      };

// The description of the toast once sent: the phones reached, or none subscribed (R19).
export const UrgentAlertDeliveryKeyEnum = {
    REACHED: 'urgentAlert.sent.reached',
    NONE: 'urgentAlert.sent.none',
} as const;

export type UrgentAlertDeliveryKey =
    (typeof UrgentAlertDeliveryKeyEnum)[keyof typeof UrgentAlertDeliveryKeyEnum];
