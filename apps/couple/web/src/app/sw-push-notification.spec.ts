import { URGENT_ALERT_VIBRATION } from './sw-push-alarm';
import { notificationUrlOf, pushNotificationOf } from './sw-push-notification';

const GENERIC = {
    title: 'Cocooning',
    body: 'Cocooning a du nouveau',
    tag: 'GENERIC',
    url: '/',
    alarm: null,
};
const RECEIVED_AT = 1_765_400_000_000;
const shown = (payload: object) =>
    pushNotificationOf(JSON.stringify(payload), RECEIVED_AT);

describe('Feature: the service worker says what the other partner did (R15 to R17, decision 0081)', () => {
    describe('Scenario: R10, a word and the photo prompt stay discreet', () => {
        it.each([
            [
                'MESSAGE_RECEIVED',
                "Ton âme sœur t'a envoyé quelque chose",
                '/messages',
            ],
            ['PHOTO_PROMPT_ISSUED', "C'est l'heure de la photo", '/messages'],
        ])('says the sentence of %s and opens its path', (kind, body, url) => {
            expect(
                shown({ kind, title: null, detail: null, path: url }),
            ).toEqual({
                title: 'Cocooning',
                body,
                tag: `${kind}:${url}`,
                url,
                alarm: null,
            });
        });
    });

    describe('Scenario: R15, the thing by its name, opened on its page', () => {
        it('names a wish added to the wishlist of the other', () => {
            expect(
                shown({
                    kind: 'WISH_ADDED',
                    title: 'Sac en cuir',
                    detail: null,
                    path: '/wishlist/w1',
                }),
            ).toEqual({
                title: 'Nouvelle envie',
                body: 'Ton âme sœur a ajouté « Sac en cuir » à sa wishlist',
                tag: 'WISH_ADDED:/wishlist/w1:Sac en cuir',
                url: '/wishlist/w1',
                alarm: null,
            });
        });

        it('says the day of an event deleted, « du samedi 12 »', () => {
            expect(
                shown({
                    kind: 'CALENDAR_EVENT_DELETED',
                    title: 'Dîner chez Léa',
                    detail: { day: '2026-12-12' },
                    path: '/agenda?day=2026-12-12',
                }),
            ).toMatchObject({
                title: 'Événement supprimé',
                body: 'Ton âme sœur a supprimé « Dîner chez Léa » du samedi 12',
                url: '/agenda?day=2026-12-12',
            });
        });

        it('says « quelque chose » without a title, and no day without a readable one', () => {
            expect(
                shown({
                    kind: 'CALENDAR_EVENT_EDITED',
                    title: null,
                    detail: { day: 'samedi' },
                    path: '/agenda',
                }),
            ).toMatchObject({
                body: 'Ton âme sœur a modifié quelque chose',
            });
        });

        it('titles the writing in a list by its name', () => {
            expect(
                shown({
                    kind: 'NOTE_WRITTEN',
                    title: 'Noël',
                    detail: { count: 3, names: [] },
                    path: '/lists/n1',
                }),
            ).toMatchObject({
                title: 'Noël a été modifiée',
                body: 'Ton âme sœur a écrit dans « Noël »',
            });
        });

        it('opens the tab of the kind when the payload has no path, or another site', () => {
            expect(
                shown({ kind: 'OUTING_ADDED', title: 'Da Mimmo' }),
            ).toMatchObject({ url: '/dates' });
            expect(
                shown({
                    kind: 'OUTING_ADDED',
                    path: '//evil.test/dates',
                }),
            ).toMatchObject({ url: '/dates' });
        });
    });

    describe('Scenario: R16, the groceries in one notification', () => {
        it.each([
            [
                'three products',
                3,
                ['Lait', 'Déodorant', 'Lavettes'],
                'Ton âme sœur a ajouté 3 produits à acheter : Lait, Déodorant, Lavettes',
            ],
            [
                'four products',
                4,
                ['Lait', 'Déodorant', 'Lavettes'],
                'Ton âme sœur a ajouté 4 produits à acheter : Lait, Déodorant, Lavettes et 1 autre',
            ],
            [
                'six products',
                6,
                ['Lait', 'Déodorant', 'Lavettes'],
                'Ton âme sœur a ajouté 6 produits à acheter : Lait, Déodorant, Lavettes et 3 autres',
            ],
            [
                'one product',
                1,
                ['Lait'],
                'Ton âme sœur a ajouté 1 produit à acheter : Lait',
            ],
        ])(
            'counts %s and names three at most',
            (_label, count, names, body) => {
                expect(
                    shown({
                        kind: 'GROCERIES_HOME_CHANGED',
                        title: null,
                        detail: { count, names },
                        path: '/lists/groceries/PARTNER',
                    }),
                ).toMatchObject({ title: 'Chez moi a été modifiée', body });
            },
        );

        it('counts the changes of the aisles and products', () => {
            expect(
                shown({
                    kind: 'GROCERIES_CATALOG_CHANGED',
                    detail: { count: 5, names: ['ignored', 7] },
                }),
            ).toMatchObject({
                title: 'Les rayons ont été modifiés',
                body: 'Ton âme sœur a fait 5 changements dans les rayons et produits',
                url: '/lists',
            });
        });
    });

    describe('Scenario: R21 of agenda, the reminder of a task', () => {
        it('shows the title of the task, one notification per task', () => {
            expect(
                shown({
                    kind: 'CALENDAR_TASK_REMINDER',
                    title: 'Arroser',
                    path: '/agenda',
                }),
            ).toEqual({
                title: 'Arroser',
                body: "À faire aujourd'hui.",
                tag: 'CALENDAR_TASK_REMINDER:/agenda:Arroser',
                url: '/agenda',
                alarm: null,
            });
        });

        it.each([
            ['without title', { kind: 'CALENDAR_TASK_REMINDER' }],
            [
                'with an empty title',
                { kind: 'CALENDAR_TASK_REMINDER', title: '' },
            ],
            [
                'with a title that is not text',
                { kind: 'CALENDAR_TASK_REMINDER', title: 7 },
            ],
        ])('says « Cocooning » for a reminder %s', (_label, payload) => {
            expect(shown(payload)).toEqual({
                title: 'Cocooning',
                body: "À faire aujourd'hui.",
                tag: 'CALENDAR_TASK_REMINDER:/agenda',
                url: '/agenda',
                alarm: null,
            });
        });
    });

    describe('Scenario: R19, the urgent alert rings every time', () => {
        const urgent = {
            kind: 'URGENT_ALERT',
            title: null,
            detail: null,
            path: '/messages',
        };

        it('vibrates long, stays until tapped and opens the messages', () => {
            expect(shown(urgent)).toEqual({
                title: '🚨 Urgence',
                body: 'Votre âme sœur a besoin de vous.',
                tag: `URGENT_ALERT:/messages:${RECEIVED_AT}`,
                url: '/messages',
                alarm: {
                    vibrate: URGENT_ALERT_VIBRATION,
                    requireInteraction: true,
                    renotify: true,
                },
            });
        });

        it('gives two alerts two tags, so the second one rings too', () => {
            const later = pushNotificationOf(
                JSON.stringify(urgent),
                RECEIVED_AT + 1,
            );
            expect(later.tag).not.toBe(shown(urgent).tag);
        });
    });

    it.each([
        ['no payload', null],
        ['an unreadable payload', '{kind'],
        ['an unknown kind', JSON.stringify({ kind: 'NOTE_RENAMED' })],
        ['a payload without kind', JSON.stringify({ text: 'Bisous' })],
        ['a payload that is not an object', '"MESSAGE_RECEIVED"'],
    ])('still shows the generic notification for %s', (_label, payload) => {
        expect(pushNotificationOf(payload, RECEIVED_AT)).toEqual(GENERIC);
    });
});

describe('Feature: a tap on a notification opens its path', () => {
    it.each([
        ['the path it carries', { url: '/wishlist/w1' }, '/wishlist/w1'],
        ['the home screen without data', null, '/'],
        [
            'the home screen for another address',
            { url: 'https://evil.test' },
            '/',
        ],
        ['the home screen for another site', { url: '//evil.test' }, '/'],
        ['the home screen for data without url', { kind: 'NOTE_SHARED' }, '/'],
    ])('opens %s', (_label, data, url) => {
        expect(notificationUrlOf(data)).toBe(url);
    });
});
