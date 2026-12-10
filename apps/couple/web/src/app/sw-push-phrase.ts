import generic from '../i18n/locales/fr/generic.json';
import push from '../i18n/locales/fr/messaging/push.json';
import type { PushPayload } from './sw-push-payload';

export type PushPhrase = {
    readonly title: string;
    readonly body: string;
};

type Phrases = { readonly title: string; readonly body: string };

const fill = (template: string, values: Record<string, string>): string =>
    template.replace(
        /\{\{(\w+)\}\}/g,
        (_match, key: string) => values[key] ?? '',
    );

// « samedi 12 », the day of the calendar written YYYY-MM-DD, whatever the time zone of the phone.
const DAY_FORMAT = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    timeZone: 'UTC',
});

const onDayOf = (day: string | null): string => {
    const date = day === null ? null : new Date(`${day}T12:00:00.000Z`);
    if (date === null || Number.isNaN(date.getTime())) return '';
    return fill(push.notification.onDay, { day: DAY_FORMAT.format(date) });
};

// R16: three names at most, then « et N autres ».
const namesOf = ({ names, count }: PushPayload): string => {
    const listed = names.join(', ');
    const others = (count ?? names.length) - names.length;
    if (others <= 0) return listed;
    const template =
        others === 1 ? push.notification.othersOne : push.notification.others;
    return fill(template, { names: listed, count: String(others) });
};

const bodyOf = (phrases: Phrases, count: number | null): string =>
    count === 1 && 'bodyOne' in phrases && typeof phrases.bodyOne === 'string'
        ? phrases.bodyOne
        : phrases.body;

// R15: the French sentence of a kind, with the name of the thing, its day, the count and the first names.
export function pushPhraseOf(payload: PushPayload): PushPhrase {
    const phrases: Phrases = push.notification[payload.kind];
    const values = {
        title:
            payload.title === null
                ? push.notification.untitled
                : `« ${payload.title} »`,
        name: payload.title ?? generic.app.name,
        onDay: onDayOf(payload.day),
        count: String(payload.count ?? 0),
        names: namesOf(payload),
    };
    return {
        title: fill(phrases.title, values),
        body: fill(bodyOf(phrases, payload.count), values),
    };
}
