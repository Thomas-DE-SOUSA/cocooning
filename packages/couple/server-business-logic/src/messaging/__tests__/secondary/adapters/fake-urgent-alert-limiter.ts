import { ensureUrgentAlertAdmitted } from '../../../domain/models/urgent-alert';
import { UrgentAlertLimiter } from '../../../domain/ports/urgent-alert-limiter';

// Mimics the API's in-memory limiter: the last admitted instant per partner of a couple, the domain decides.
export class FakeUrgentAlertLimiter extends UrgentAlertLimiter {
    private lastAlerts: ReadonlyMap<string, Date> = new Map();

    override admit(coupleId: string, partnerId: string, now: Date): void {
        const key = `${coupleId}:${partnerId}`;
        ensureUrgentAlertAdmitted(this.lastAlerts.get(key) ?? null, now);
        this.lastAlerts = new Map([...this.lastAlerts, [key, now]]);
    }
}
