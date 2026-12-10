import { FlashMessageSentEvent } from '../events/flash-message-sent.event';
import { InstantPhotoSentEvent } from '../events/instant-photo-sent.event';
import { PhotoPromptIssuedEvent } from '../events/photo-prompt-issued.event';
import {
    type NotificationPlanner,
    notificationPlanWith,
} from './notification-planner';
import {
    messageReceived,
    photoPromptIssued,
} from './push-notification-notices';
import {
    type NotificationRule,
    toBoth,
    toPartner,
} from './push-notification-rules';
import { AGENDA_RULES } from './push-notification-rules-agenda';
import { GROCERIES_RULES } from './push-notification-rules-groceries';
import { NOTES_RULES } from './push-notification-rules-notes';
import { OUTINGS_RULES } from './push-notification-rules-outings';
import { WISHLIST_RULES } from './push-notification-rules-wishlist';

const MESSAGES_RULES: ReadonlyArray<[string, NotificationRule]> = [
    [FlashMessageSentEvent.EVENT_NAME, toPartner(messageReceived)],
    [InstantPhotoSentEvent.EVENT_NAME, toPartner(messageReceived)],
    [PhotoPromptIssuedEvent.EVENT_NAME, toBoth(photoPromptIssued)],
];

// The explicit table of EVENT_NAME to notification (decision 0004): R10 to R18 of messaging, one table per context.
// Each rule gives the kind, the category, the recipients, the detail and the path, or the gesture it groups.
const RULES: ReadonlyMap<string, NotificationRule> = new Map([
    ...MESSAGES_RULES,
    ...AGENDA_RULES,
    ...NOTES_RULES,
    ...WISHLIST_RULES,
    ...OUTINGS_RULES,
    ...GROCERIES_RULES,
]);

// The single table of the relay (decision 0004).
export const pushNotificationsOf: NotificationPlanner =
    notificationPlanWith(RULES);
