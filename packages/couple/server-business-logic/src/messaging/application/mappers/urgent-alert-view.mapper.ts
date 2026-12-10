export type UrgentAlertView = {
    readonly deliveredCount: number;
};

export const toUrgentAlertView = (deliveredCount: number): UrgentAlertView => ({
    deliveredCount,
});
