import { messagingFlashMessageSendAction } from '../actions/messaging-flash-message-send.action';
import { messagingFlashMessageWithdrawAction } from '../actions/messaging-flash-message-withdraw.action';
import { messagingInstantPhotoSendAction } from '../actions/messaging-instant-photo-send.action';
import { messagingInstantPhotoWithdrawAction } from '../actions/messaging-instant-photo-withdraw.action';
import { messagingNotificationPreferenceSetAction } from '../actions/messaging-notification-preference-set.action';
import { messagingOlderMessagesAction } from '../actions/messaging-older-messages.action';
import { messagingPhotoPromptAnswerAction } from '../actions/messaging-photo-prompt-answer.action';
import { messagingPushPublicKeyAction } from '../actions/messaging-push-public-key.action';
import { messagingPushSubscribeAction } from '../actions/messaging-push-subscribe.action';
import { messagingPushUnsubscribeAction } from '../actions/messaging-push-unsubscribe.action';
import { messagingUrgentAlertSendAction } from '../actions/messaging-urgent-alert-send.action';
import { BrowserPhonePushGateway } from './browser/browser-phone-push.gateway';
import type { MessageCommandGateway } from './ports/message-command.gateway';
import type { NotificationPreferenceCommandGateway } from './ports/notification-preference-command.gateway';
import type { OlderMessagesGateway } from './ports/older-messages.gateway';
import type { PhonePushGateway } from './ports/phone-push.gateway';
import type { PushSubscriptionCommandGateway } from './ports/push-subscription-command.gateway';
import type { UrgentAlertCommandGateway } from './ports/urgent-alert-command.gateway';
import { ServerActionMessageCommandGateway } from './server-action/server-action-message-command.gateway';
import { ServerActionNotificationPreferenceCommandGateway } from './server-action/server-action-notification-preference-command.gateway';
import { ServerActionOlderMessagesGateway } from './server-action/server-action-older-messages.gateway';
import { ServerActionPushSubscriptionCommandGateway } from './server-action/server-action-push-subscription-command.gateway';
import { ServerActionUrgentAlertCommandGateway } from './server-action/server-action-urgent-alert-command.gateway';

export const messageCommandGateway: MessageCommandGateway =
    new ServerActionMessageCommandGateway({
        sendFlashMessage: messagingFlashMessageSendAction,
        withdrawFlashMessage: messagingFlashMessageWithdrawAction,
        sendInstantPhoto: messagingInstantPhotoSendAction,
        answerPhotoPrompt: messagingPhotoPromptAnswerAction,
        withdrawInstantPhoto: messagingInstantPhotoWithdrawAction,
    });

export const olderMessagesGateway: OlderMessagesGateway =
    new ServerActionOlderMessagesGateway(messagingOlderMessagesAction);

export const phonePushGateway: PhonePushGateway = new BrowserPhonePushGateway();

export const pushSubscriptionCommandGateway: PushSubscriptionCommandGateway =
    new ServerActionPushSubscriptionCommandGateway({
        getPushPublicKey: messagingPushPublicKeyAction,
        subscribe: messagingPushSubscribeAction,
        unsubscribe: messagingPushUnsubscribeAction,
    });

export const notificationPreferenceCommandGateway: NotificationPreferenceCommandGateway =
    new ServerActionNotificationPreferenceCommandGateway(
        messagingNotificationPreferenceSetAction,
    );

export const urgentAlertCommandGateway: UrgentAlertCommandGateway =
    new ServerActionUrgentAlertCommandGateway(messagingUrgentAlertSendAction);
