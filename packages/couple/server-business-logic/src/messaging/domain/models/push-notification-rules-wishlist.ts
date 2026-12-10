import {
    NotificationCategoryEnum,
    type PushNotificationKind,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    WishCreatedEvent,
    WishEditedEvent,
    WishRestoredEvent,
    WishSetAsideEvent,
    WishWithdrawnEvent,
} from '../../../wishlist/domain/events';
import { wishPathOf } from './notification-paths';
import { claimedByPartner } from './push-notification-conditions';
import { thingNoticeOf, wishNoticeOf } from './push-notification-notices';
import {
    type NotificationRule,
    toPartner,
    whether,
} from './push-notification-rules';

const onItsPage = (kind: PushNotificationKind): NotificationRule =>
    toPartner(
        thingNoticeOf(
            kind,
            NotificationCategoryEnum.WISHLIST,
            ({ aggregateId }) => wishPathOf(aggregateId),
        ),
    );

// R10 to R12 of wishlist: only the partner who claimed the wish hears of it; the author never learns there was one.
const toClaimer = (kind: PushNotificationKind): NotificationRule =>
    toPartner(wishNoticeOf(kind), claimedByPartner);

// R12 of messaging: a wish of my partner's list, added, edited or deleted; a gift idea and a claim tell nothing (R13).
export const WISHLIST_RULES: ReadonlyArray<[string, NotificationRule]> = [
    [
        WishCreatedEvent.EVENT_NAME,
        onItsPage(PushNotificationKindEnum.WISH_ADDED),
    ],
    [
        WishEditedEvent.EVENT_NAME,
        onItsPage(PushNotificationKindEnum.WISH_EDITED),
    ],
    [
        WishWithdrawnEvent.EVENT_NAME,
        whether(
            claimedByPartner,
            toClaimer(PushNotificationKindEnum.WISH_WITHDRAWN),
            toPartner(
                thingNoticeOf(
                    PushNotificationKindEnum.WISH_DELETED,
                    NotificationCategoryEnum.WISHLIST,
                    () => WebRouterEnum.WISHLIST,
                ),
            ),
        ),
    ],
    [
        WishSetAsideEvent.EVENT_NAME,
        toClaimer(PushNotificationKindEnum.WISH_SET_ASIDE),
    ],
    [
        WishRestoredEvent.EVENT_NAME,
        toClaimer(PushNotificationKindEnum.WISH_AVAILABLE_AGAIN),
    ],
];
