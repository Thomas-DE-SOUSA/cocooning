import { Module } from '@nestjs/common';
import { MessagingServiceModule } from './messaging-service.module';
import {
    AnswerPhotoPromptController,
    GetInstantPhotoFileController,
    GetPushPublicKeyController,
    GetTodayPhotoPromptController,
    ListMessageFeedController,
    ListNotificationPreferencesController,
    SendFlashMessageController,
    SendInstantPhotoController,
    SendUrgentAlertController,
    SetNotificationPreferenceController,
    SubscribePushNotificationsController,
    UnsubscribePushNotificationsController,
    WithdrawFlashMessageController,
    WithdrawInstantPhotoController,
} from './primary/controllers';
import { MessagingCoupleGuard } from './primary/couple';
import {
    OutboxRelayScheduler,
    PhotoPromptScheduler,
} from './primary/scheduler';

@Module({
    imports: [MessagingServiceModule],
    controllers: [
        ListMessageFeedController,
        SendFlashMessageController,
        WithdrawFlashMessageController,
        SendInstantPhotoController,
        WithdrawInstantPhotoController,
        GetInstantPhotoFileController,
        GetTodayPhotoPromptController,
        AnswerPhotoPromptController,
        SubscribePushNotificationsController,
        UnsubscribePushNotificationsController,
        GetPushPublicKeyController,
        ListNotificationPreferencesController,
        SetNotificationPreferenceController,
        SendUrgentAlertController,
    ],
    providers: [
        MessagingCoupleGuard,
        PhotoPromptScheduler,
        OutboxRelayScheduler,
    ],
})
export class MessagingModule {}
