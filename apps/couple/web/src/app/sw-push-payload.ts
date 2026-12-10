import {
    type PushNotificationKind,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';

// What the relay sends (decision 0081): the kind, the name of the thing, its detail and the PWA route to open.
export type PushPayload = {
    readonly kind: PushNotificationKind;
    readonly title: string | null;
    readonly day: string | null;
    readonly count: number | null;
    readonly names: ReadonlyArray<string>;
    readonly path: string | null;
};

const KINDS: readonly string[] = Object.values(PushNotificationKindEnum);

const isKind = (value: unknown): value is PushNotificationKind =>
    typeof value === 'string' && KINDS.includes(value);

const fieldOf = (source: unknown, key: string): unknown =>
    typeof source === 'object' && source !== null && key in source
        ? (source as Record<string, unknown>)[key]
        : null;

const textOf = (source: unknown, key: string): string | null => {
    const value = fieldOf(source, key);
    return typeof value === 'string' && value !== '' ? value : null;
};

const countOf = (detail: unknown): number | null => {
    const value = fieldOf(detail, 'count');
    return typeof value === 'number' && Number.isInteger(value) ? value : null;
};

const namesOf = (detail: unknown): ReadonlyArray<string> => {
    const value = fieldOf(detail, 'names');
    return Array.isArray(value)
        ? value.filter((name): name is string => typeof name === 'string')
        : [];
};

// R17: only a route of the PWA, never another site.
const pathOf = (parsed: unknown): string | null => {
    const path = textOf(parsed, 'path');
    return path !== null && path.startsWith('/') && !path.startsWith('//')
        ? path
        : null;
};

const parsed = (payload: string): unknown => {
    try {
        return JSON.parse(payload);
    } catch {
        // Unreadable JSON: the push still shows the generic notification, as userVisibleOnly requires.
        return null;
    }
};

// A payload without a known kind is unreadable; any other field missing or malformed is simply absent.
export function payloadOf(payload: string | null): PushPayload | null {
    const read = payload === null ? null : parsed(payload);
    const kind = fieldOf(read, 'kind');
    if (!isKind(kind)) return null;
    const detail = fieldOf(read, 'detail');
    return {
        kind,
        title: textOf(read, 'title'),
        day: textOf(detail, 'day'),
        count: countOf(detail),
        names: namesOf(detail),
        path: pathOf(read),
    };
}
