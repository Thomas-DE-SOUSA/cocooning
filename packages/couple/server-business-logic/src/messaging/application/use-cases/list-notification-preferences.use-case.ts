import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { notificationSettingsOf } from '../../domain/models/notification-preference';
import type { NotificationPreferenceRepository } from '../../domain/ports/notification-preference.repository';
import {
    type NotificationPreferencesView,
    toNotificationPreferencesView,
} from '../mappers/notification-preferences-view.mapper';

// R18: the six categories of the card « Me prévenir quand ton âme sœur… », for the partner who reads them.
export class ListNotificationPreferencesUseCase {
    constructor(
        private readonly notificationPreferenceRepository: NotificationPreferenceRepository,
    ) {}

    async execute(
        context: ExecutionContext,
    ): Promise<NotificationPreferencesView> {
        const stored =
            await this.notificationPreferenceRepository.findOfPartner(
                context.coupleId,
                context.userId,
            );
        return toNotificationPreferencesView(notificationSettingsOf(stored));
    }
}
