import {
    NotificationCategoryEnum,
    OutingVisibilityEnum,
    type PushNotificationKind,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    OutingCreatedEvent,
    OutingDeletedEvent,
    OutingEditedEvent,
    OutingMarkedDoneEvent,
    OutingMemoryEditedEvent,
    OutingPhotoAddedEvent,
    OutingRevisitedEvent,
    OutingSharedEvent,
} from '../../../outings/domain/events';
import { outingPathOf } from './notification-paths';
import { createdWith } from './push-notification-conditions';
import { thingNoticeOf } from './push-notification-notices';
import { type NotificationRule, toPartner } from './push-notification-rules';
import type { OutboxEvent } from './outbox-event';

// R13: a date of « Mes dates » tells nobody, whatever its gesture.
const shared = createdWith(OutingVisibilityEnum.SHARED);

const outingRule = (
    kind: PushNotificationKind,
    pathOf: (event: OutboxEvent) => string = ({ aggregateId }) =>
        outingPathOf(aggregateId),
): NotificationRule =>
    toPartner(
        thingNoticeOf(kind, NotificationCategoryEnum.OUTINGS, pathOf),
        shared,
    );

// R12 of messaging: the gestures on a date of « Nos dates »; a date shared later is added for the other (R13).
export const OUTINGS_RULES: ReadonlyArray<[string, NotificationRule]> = [
    [
        OutingCreatedEvent.EVENT_NAME,
        outingRule(PushNotificationKindEnum.OUTING_ADDED),
    ],
    [
        OutingSharedEvent.EVENT_NAME,
        outingRule(PushNotificationKindEnum.OUTING_ADDED),
    ],
    [
        OutingEditedEvent.EVENT_NAME,
        outingRule(PushNotificationKindEnum.OUTING_EDITED),
    ],
    [
        OutingDeletedEvent.EVENT_NAME,
        outingRule(
            PushNotificationKindEnum.OUTING_DELETED,
            () => WebRouterEnum.OUTINGS,
        ),
    ],
    [
        OutingMarkedDoneEvent.EVENT_NAME,
        outingRule(PushNotificationKindEnum.OUTING_DONE),
    ],
    [
        OutingRevisitedEvent.EVENT_NAME,
        outingRule(PushNotificationKindEnum.OUTING_REVISITED),
    ],
    [
        OutingMemoryEditedEvent.EVENT_NAME,
        outingRule(PushNotificationKindEnum.OUTING_MEMORY_EDITED),
    ],
    [
        OutingPhotoAddedEvent.EVENT_NAME,
        outingRule(PushNotificationKindEnum.OUTING_PHOTO_ADDED),
    ],
];
