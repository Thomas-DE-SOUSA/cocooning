import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { urgentAlertOf } from '../../domain/models/urgent-alert';
import type { UrgentAlertLimiter } from '../../domain/ports/urgent-alert-limiter';
import type { PushNotificationService } from '../../domain/services/push-notification.service';
import {
    toUrgentAlertView,
    type UrgentAlertView,
} from '../mappers/urgent-alert-view.mapper';

// R19, R20 (decision 0083): sent at once to every phone of the other partner, without the outbox, nothing stored;
// at most one every ten seconds per partner, whatever the other switched off.
export class SendUrgentAlertUseCase {
    constructor(
        private readonly pushNotificationService: PushNotificationService,
        private readonly urgentAlertLimiter: UrgentAlertLimiter,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(context: ExecutionContext): Promise<UrgentAlertView> {
        const now = this.dateTimeProvider.now();
        this.urgentAlertLimiter.admit(context.coupleId, context.userId, now);
        const deliveredCount = await this.pushNotificationService.sendNow(
            urgentAlertOf(context),
        );
        return toUrgentAlertView(deliveredCount);
    }
}
