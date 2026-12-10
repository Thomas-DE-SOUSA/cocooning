import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { isCalendarDay } from '@cocooning/shared-kernel/utils';

// R17: the PWA route of one thing, its parameter replaced by the identifier of the thing.
export const pathWith = (route: string, param: string, id: string): string =>
    route.replace(`:${param}`, encodeURIComponent(id));

// R17: the agenda opens on the day of the event when the event says it, else on today.
export const agendaPathOf = (day: string | null): string =>
    day === null ? WebRouterEnum.AGENDA : `${WebRouterEnum.AGENDA}?day=${day}`;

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
