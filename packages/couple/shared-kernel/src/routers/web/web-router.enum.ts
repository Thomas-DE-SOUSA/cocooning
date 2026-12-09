import type { RouteGroup } from '../route-group';
import { AgendaRouteEnum } from './agenda.route';
import { AuthenticationRouteEnum } from './authentication.route';
import { GroceriesRouteEnum } from './groceries.route';
import { HomeRouteEnum } from './home.route';
import { MessagingRouteEnum } from './messaging.route';
import { NotesRouteEnum } from './notes.route';
import { OfflineRouteEnum } from './offline.route';
import { OutingsRouteEnum } from './outings.route';
import { PairingRouteEnum } from './pairing.route';
import { WishlistRouteEnum } from './wishlist.route';

export const WEB_ROUTE_GROUPS = [
    AgendaRouteEnum,
    AuthenticationRouteEnum,
    GroceriesRouteEnum,
    HomeRouteEnum,
    MessagingRouteEnum,
    NotesRouteEnum,
    OfflineRouteEnum,
    OutingsRouteEnum,
    PairingRouteEnum,
    WishlistRouteEnum,
] as const satisfies readonly RouteGroup[];

export const WebRouterEnum = {
    ...AgendaRouteEnum,
    ...AuthenticationRouteEnum,
    ...GroceriesRouteEnum,
    ...HomeRouteEnum,
    ...MessagingRouteEnum,
    ...NotesRouteEnum,
    ...OfflineRouteEnum,
    ...OutingsRouteEnum,
    ...PairingRouteEnum,
    ...WishlistRouteEnum,
} as const satisfies RouteGroup;
