import { Injectable } from '@nestjs/common';
import {
    ensureUrgentAlertAdmitted,
    UrgentAlertLimiter,
} from '@cocooning/couple-server-business-logic/messaging';

// One API instance runs (decision 0083, like decision 0064): the last urgent alert of each partner lives in its memory,
// a restart forgets it. Checking and remembering happen in one synchronous step: two phones cannot both pass.
@Injectable()
export class InMemoryUrgentAlertLimiter extends UrgentAlertLimiter {
    private readonly lastAlerts = new Map<string, Date>();

    override admit(coupleId: string, partnerId: string, now: Date): void {
        const key = `${coupleId}:${partnerId}`;
        ensureUrgentAlertAdmitted(this.lastAlerts.get(key) ?? null, now);
        this.lastAlerts.set(key, now);
    }
}
