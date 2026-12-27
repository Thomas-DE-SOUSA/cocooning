import {
    NotificationCategoryEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    GroceryAisleCreatedEvent,
    GroceryAisleDeletedEvent,
    GroceryAisleRenamedEvent,
    GroceryAislesReorderedEvent,
    GroceryProductCreatedEvent,
    GroceryProductDeletedEvent,
    GroceryProductEditedEvent,
    GroceryProductMarkedMissingEvent,
    GroceryProductUnmarkedMissingEvent,
} from '../../../groceries/domain/events';
import {
    COUPLE_ID,
    PARTNER_A,
} from '../../__tests__/fixtures/messaging-test.data';
import { planOfOne } from '../../__tests__/fixtures/messaging-test.rules';

const MILK = { title: 'Lait' };
const gesture = (
    key: string,
    kind: string,
    path: string,
    count: number,
    name: string | null,
) => ({
    notifications: [],
    gestures: [
        {
            coupleId: COUPLE_ID,
            actorId: PARTNER_A,
            key,
            kind,
            category: NotificationCategoryEnum.GROCERIES,
            title: null,
            path,
            count,
            name,
        },
    ],
});
const atHome = (count: number) =>
    gesture(
        'GROCERIES:HOME',
        PushNotificationKindEnum.GROCERIES_HOME_CHANGED,
        '/lists/groceries/MINE',
        count,
        'Lait',
    );
const IN_CATALOG = gesture(
    'GROCERIES:CATALOG',
    PushNotificationKindEnum.GROCERIES_CATALOG_CHANGED,
    '/lists/groceries/MINE/aisles',
    1,
    null,
);

describe('Feature: what the groceries notify, always grouped (R12, R16 of messaging)', () => {
    it.each([
        [
            'a product missing',
            GroceryProductMarkedMissingEvent.EVENT_NAME,
            MILK,
            1,
        ],
        [
            'a new product missing',
            GroceryProductCreatedEvent.EVENT_NAME,
            { ...MILK, missingAtHome: true },
            1,
        ],
        [
            'a product found again',
            GroceryProductUnmarkedMissingEvent.EVENT_NAME,
            MILK,
            -1,
        ],
    ])(
        'counts %s in the home of who is told, by its name',
        (_label, eventName, data, count) => {
            expect(planOfOne(eventName, data)).toEqual(atHome(count));
        },
    );

    it.each([
        [
            'a new product missing only in a « Chez moi »',
            GroceryProductCreatedEvent.EVENT_NAME,
            { ...MILK, missingAtHome: false },
        ],
        ['a product edited', GroceryProductEditedEvent.EVENT_NAME, MILK],
        ['a product deleted', GroceryProductDeletedEvent.EVENT_NAME, MILK],
        ['an aisle added', GroceryAisleCreatedEvent.EVENT_NAME, MILK],
        ['an aisle renamed', GroceryAisleRenamedEvent.EVENT_NAME, MILK],
        ['an aisle deleted', GroceryAisleDeletedEvent.EVENT_NAME, MILK],
        [
            'the order of the aisles',
            GroceryAislesReorderedEvent.EVENT_NAME,
            null,
        ],
    ])(
        'counts %s in the aisles and products, without a name',
        (_label, eventName, data) => {
            expect(planOfOne(eventName, data)).toEqual(IN_CATALOG);
        },
    );
});
