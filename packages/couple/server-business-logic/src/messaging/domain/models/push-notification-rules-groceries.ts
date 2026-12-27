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
    GROCERIES_CATALOG_DIGEST_KEY,
    GROCERIES_HOME_DIGEST_KEY,
} from './notification-digest';
import {
    HOME_AISLES_PATH,
    HOME_GROCERIES_PATH,
    titleOf,
} from './notification-paths';
import { missingAtHome } from './push-notification-conditions';
import {
    digestedToPartner,
    type GestureOf,
    type NotificationRule,
    whether,
} from './push-notification-rules';

// R16: « Chez moi a été modifiée : Ton âme sœur a ajouté N produits à acheter », -1 for a product found again; only
// gestures in the home of who is told reach here (decision 0087).
const atHome =
    (count: number): GestureOf =>
    ({ data }) => ({
        key: GROCERIES_HOME_DIGEST_KEY,
        kind: PushNotificationKindEnum.GROCERIES_HOME_CHANGED,
        category: NotificationCategoryEnum.GROCERIES,
        title: null,
        path: HOME_GROCERIES_PATH,
        count,
        name: titleOf(data),
    });

// R16: « Les rayons ont été modifiés : Ton âme sœur a fait N changements dans les rayons et produits ».
const inCatalog: GestureOf = () => ({
    key: GROCERIES_CATALOG_DIGEST_KEY,
    kind: PushNotificationKindEnum.GROCERIES_CATALOG_CHANGED,
    category: NotificationCategoryEnum.GROCERIES,
    title: null,
    path: HOME_AISLES_PATH,
    count: 1,
    name: null,
});

const catalogChange = digestedToPartner(inCatalog);

// R12, R16 of messaging: the groceries are always grouped; the events of a « Chez moi » are never written (R13).
export const GROCERIES_RULES: ReadonlyArray<[string, NotificationRule]> = [
    [GroceryProductMarkedMissingEvent.EVENT_NAME, digestedToPartner(atHome(1))],
    [
        GroceryProductUnmarkedMissingEvent.EVENT_NAME,
        digestedToPartner(atHome(-1)),
    ],
    [
        GroceryProductCreatedEvent.EVENT_NAME,
        whether(missingAtHome, digestedToPartner(atHome(1)), catalogChange),
    ],
    [GroceryProductEditedEvent.EVENT_NAME, catalogChange],
    [GroceryProductDeletedEvent.EVENT_NAME, catalogChange],
    [GroceryAisleCreatedEvent.EVENT_NAME, catalogChange],
    [GroceryAisleRenamedEvent.EVENT_NAME, catalogChange],
    [GroceryAisleDeletedEvent.EVENT_NAME, catalogChange],
    [GroceryAislesReorderedEvent.EVENT_NAME, catalogChange],
];
