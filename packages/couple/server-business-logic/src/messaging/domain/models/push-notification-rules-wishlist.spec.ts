import {
    NotificationCategoryEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    WishClaimCreatedEvent,
    WishCreatedEvent,
    WishEditedEvent,
    WishWithdrawnEvent,
} from '../../../wishlist/domain/events';
import { PARTNER_A } from '../../__tests__/fixtures/messaging-test.data';
import { AGGREGATE_ID } from '../../__tests__/fixtures/messaging-test.push-data';
import {
    notificationsOfOne,
    toPartnerOfA,
} from '../../__tests__/fixtures/messaging-test.rules';

const { WISHLIST } = NotificationCategoryEnum;
const BAG = 'Sac en cuir';

describe('Feature: what the wishes of my partner notify (R12, R13 of messaging)', () => {
    it.each([
        [
            'added',
            WishCreatedEvent.EVENT_NAME,
            PushNotificationKindEnum.WISH_ADDED,
            { ownerId: PARTNER_A, title: BAG },
        ],
        [
            'edited',
            WishEditedEvent.EVENT_NAME,
            PushNotificationKindEnum.WISH_EDITED,
            { title: BAG },
        ],
    ])(
        'rings the other partner for a wish %s, on its page',
        (_label, eventName, kind, data) => {
            expect(notificationsOfOne(eventName, data)).toEqual(
                toPartnerOfA(kind, WISHLIST, BAG, `/wishlist/${AGGREGATE_ID}`),
            );
        },
    );

    it('rings the other partner for a wish deleted that nobody planned to give, on the wishlist', () => {
        expect(
            notificationsOfOne(WishWithdrawnEvent.EVENT_NAME, {
                title: BAG,
                claimedByPartner: false,
            }),
        ).toEqual(
            toPartnerOfA(
                PushNotificationKindEnum.WISH_DELETED,
                WISHLIST,
                BAG,
                '/wishlist',
            ),
        );
    });

    it('tells the partner who planned to give it that it was withdrawn, once', () => {
        expect(
            notificationsOfOne(WishWithdrawnEvent.EVENT_NAME, {
                title: BAG,
                claimedByPartner: true,
            }),
        ).toEqual(
            toPartnerOfA(
                PushNotificationKindEnum.WISH_WITHDRAWN,
                WISHLIST,
                BAG,
                '/wishlist',
            ),
        );
    });

    it('R13: never tells what a partner plans to give', () => {
        expect(
            notificationsOfOne(WishClaimCreatedEvent.EVENT_NAME, {
                wishId: AGGREGATE_ID,
            }),
        ).toEqual([]);
    });
});
