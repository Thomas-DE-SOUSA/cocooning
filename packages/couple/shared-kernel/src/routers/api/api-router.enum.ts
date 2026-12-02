import type { RouteGroup } from '../route-group';
import { AgendaRouteEnum } from './agenda.route';
import { AuthenticationRouteEnum } from './authentication.route';
import { HealthRouteEnum } from './health.route';
import { MessagingRouteEnum } from './messaging.route';
import { NotesRouteEnum } from './notes.route';
import { PairingRouteEnum } from './pairing.route';
import { WishlistRouteEnum } from './wishlist.route';

export const API_ROUTE_GROUPS = [
    HealthRouteEnum,
    AuthenticationRouteEnum,
    PairingRouteEnum,
    NotesRouteEnum,
    AgendaRouteEnum,
    MessagingRouteEnum,
    WishlistRouteEnum,
] as const satisfies readonly RouteGroup[];

export const ApiRouterEnum = {
    ...HealthRouteEnum,
    ...AuthenticationRouteEnum,
    ...PairingRouteEnum,
    ...NotesRouteEnum,
    ...AgendaRouteEnum,
    ...MessagingRouteEnum,
    ...WishlistRouteEnum,
} as const satisfies RouteGroup;
