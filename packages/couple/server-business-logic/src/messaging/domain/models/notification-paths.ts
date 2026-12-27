import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { isCalendarDay } from '@cocooning/shared-kernel/utils';

// R17: the PWA route of one thing, its parameter replaced by the identifier of the thing.
export const pathWith = (route: string, param: string, id: string): string =>
    route.replace(`:${param}`, encodeURIComponent(id));

// R17: the agenda opens on the day of the event when the event says it, else on today.
export const agendaPathOf = (day: string | null): string =>
    day === null ? WebRouterEnum.AGENDA : `${WebRouterEnum.AGENDA}?day=${day}`;

// R17: the page of a wish, a date or a list; the « Chez moi » of who is told and its aisles.
export const wishPathOf = (wishId: string): string =>
    pathWith(WebRouterEnum.WISH, 'wishId', wishId);

export const outingPathOf = (outingId: string): string =>
    pathWith(WebRouterEnum.OUTING, 'outingId', outingId);

export const notePathOf = (noteId: string): string =>
    pathWith(WebRouterEnum.NOTE_LIST, 'noteId', noteId);

// Decision 0087: a grocery notice opens the home of who is told, its « Chez moi ».
export const HOME_GROCERIES_PATH = pathWith(
    WebRouterEnum.GROCERY_LIST,
    'kind',
    GroceryListKindEnum.MINE,
);

export const HOME_AISLES_PATH = pathWith(
    WebRouterEnum.GROCERY_AISLES,
    'kind',
    GroceryListKindEnum.MINE,
);

const textOf = (data: unknown, key: string): string | null => {
    if (typeof data !== 'object' || data === null || !(key in data)) {
        return null;
    }
    const value: unknown = (data as Record<string, unknown>)[key];
    return typeof value === 'string' ? value : null;
};

// R15: the name of the thing, when its event carries one; unreadable data names nothing.
export const titleOf = (data: unknown): string | null => textOf(data, 'title');

export const dayOf = (data: unknown): string | null => {
    const day = textOf(data, 'day');
    return day !== null && isCalendarDay(day) ? day : null;
};
