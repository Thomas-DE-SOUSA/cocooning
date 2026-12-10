// R20: admits a partner's urgent alert and remembers its instant in one synchronous step, so two phones sending together
// cannot both pass; ensureUrgentAlertAdmitted decides, URGENT_ALERT_TOO_SOON refuses.
export abstract class UrgentAlertLimiter {
    abstract admit(coupleId: string, partnerId: string, now: Date): void;
}
