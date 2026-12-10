import {
    CalendarEventVisibilityEnum,
    NotificationCategoryEnum,
    NoteVisibilityEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    CalendarEventCreatedEvent,
    CalendarEventEditedEvent,
    CalendarEventSharedEvent,
    CalendarTaskCheckedEvent,
    CalendarTaskCreatedEvent,
    CalendarTaskReminderDueEvent,
} from '../../../agenda/domain/events';
import {
    NoteCreatedEvent,
    NoteRenamedEvent,
    NoteSharedEvent,
} from '../../../notes/domain/events';
import {
    AS_A,
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
} from '../../__tests__/fixtures/messaging-test.data';
import {
    WishCreatedEvent,
    WishRestoredEvent,
    WishSetAsideEvent,
    WishWithdrawnEvent,
} from '../../../wishlist/domain/events';
import {
    AGGREGATE_ID,
    outboxEventOf,
} from '../../__tests__/fixtures/messaging-test.push-data';
import type { OutboxEvent } from './outbox-event';
import { pushNotificationsOf as planOf } from './push-notification-plan';

// The notifications that ring at once: none of these events is grouped (R16).
const pushNotificationsOf = (events: ReadonlyArray<OutboxEvent>) =>
    planOf(events).notifications;

const toPartnerOfA = (kind: string, category: string, path: string) => [
    {
        coupleId: COUPLE_ID,
        kind,
        category,
        excludedPartnerId: PARTNER_A,
        recipientId: null,
        title: null,
        detail: null,
        path,
    },
];
const created = (visibility: string) => ({ ownerId: PARTNER_A, visibility });
const notificationsOf = (eventName: string, data: unknown) =>
    pushNotificationsOf([outboxEventOf(1, eventName, AS_A, data)]);

describe('Feature: what the notes and the agenda notify', () => {
    describe('Scenario: agenda R10, an event that becomes visible to the other', () => {
        it.each([
            [
                'created shared',
                CalendarEventCreatedEvent.EVENT_NAME,
                created(CalendarEventVisibilityEnum.SHARED),
            ],
            ['shared later', CalendarEventSharedEvent.EVENT_NAME, null],
        ])(
            'rings the other partner for an event %s',
            (_label, eventName, data) => {
                expect(notificationsOf(eventName, data)).toEqual(
                    toPartnerOfA(
                        PushNotificationKindEnum.CALENDAR_EVENT_ADDED,
                        NotificationCategoryEnum.AGENDA,
                        '/agenda',
                    ),
                );
            },
        );
    });

    describe('Scenario: notes R9, a note that becomes visible to the other', () => {
        it.each([
            [
                'created shared',
                NoteCreatedEvent.EVENT_NAME,
                created(NoteVisibilityEnum.SHARED),
            ],
            ['shared later', NoteSharedEvent.EVENT_NAME, null],
        ])(
            'rings the other partner for a note %s',
            (_label, eventName, data) => {
                expect(notificationsOf(eventName, data)).toEqual(
                    toPartnerOfA(
                        PushNotificationKindEnum.NOTE_SHARED,
                        NotificationCategoryEnum.NOTES,
                        `/lists/${AGGREGATE_ID}`,
                    ),
                );
            },
        );
    });

    describe('Scenario: what stays private or changes nothing for the other', () => {
        it.each([
            [
                'a private calendar event',
                CalendarEventCreatedEvent.EVENT_NAME,
                created(CalendarEventVisibilityEnum.PRIVATE),
            ],
            [
                'a private note',
                NoteCreatedEvent.EVENT_NAME,
                created(NoteVisibilityEnum.PRIVATE),
            ],
            [
                'an edited calendar event',
                CalendarEventEditedEvent.EVENT_NAME,
                null,
            ],
            ['a renamed note', NoteRenamedEvent.EVENT_NAME, null],
            ['a created note without data', NoteCreatedEvent.EVENT_NAME, null],
            [
                'a created note with text data',
                NoteCreatedEvent.EVENT_NAME,
                'SHARED',
            ],
            [
                'a created note without visibility',
                NoteCreatedEvent.EVENT_NAME,
                { ownerId: PARTNER_A },
            ],
        ])('notifies nobody for %s', (_label, eventName, data) => {
            expect(notificationsOf(eventName, data)).toEqual([]);
        });
    });
});

describe('Feature: what the wishes notify (R10 to R12 of wishlist)', () => {
    const claimed = (claimedByPartner: boolean) => ({ claimedByPartner });

    it.each([
        [
            'set aside',
            WishSetAsideEvent.EVENT_NAME,
            PushNotificationKindEnum.WISH_SET_ASIDE,
        ],
        [
            'restored',
            WishRestoredEvent.EVENT_NAME,
            PushNotificationKindEnum.WISH_AVAILABLE_AGAIN,
        ],
        [
            'withdrawn',
            WishWithdrawnEvent.EVENT_NAME,
            PushNotificationKindEnum.WISH_WITHDRAWN,
        ],
    ])(
        'rings the partner who claimed a wish %s by its author',
        (_label, eventName, kind) => {
            expect(notificationsOf(eventName, claimed(true))).toEqual(
                toPartnerOfA(
                    kind,
                    NotificationCategoryEnum.WISHLIST,
                    '/wishlist',
                ),
            );
        },
    );

    it.each([
        [
            'a wish set aside that nobody claimed',
            WishSetAsideEvent.EVENT_NAME,
            claimed(false),
        ],
        [
            'a wish restored that nobody claimed',
            WishRestoredEvent.EVENT_NAME,
            claimed(false),
        ],
        [
            'a wish withdrawn already bought or never claimed',
            WishWithdrawnEvent.EVENT_NAME,
            claimed(false),
        ],
        ['a wish set aside without data', WishSetAsideEvent.EVENT_NAME, null],
        [
            'a wish restored with unreadable data',
            WishRestoredEvent.EVENT_NAME,
            { claimedByPartner: 'yes' },
        ],
        [
            'a wish withdrawn with text data',
            WishWithdrawnEvent.EVENT_NAME,
            'true',
        ],
        ['a created wish', WishCreatedEvent.EVENT_NAME, { ownerId: PARTNER_A }],
    ])('notifies nobody for %s', (_label, eventName, data) => {
        expect(notificationsOf(eventName, data)).toEqual([]);
    });
});

describe('Feature: what the reminder of a task notifies (R21 of agenda)', () => {
    const REMINDER = PushNotificationKindEnum.CALENDAR_TASK_REMINDER;
    const BY_THE_APP = {
        coupleId: COUPLE_ID,
        userId: '00000000-0000-0000-0000-000000000000',
    };
    const reminderOf = (audience: string, visibility: string) =>
        pushNotificationsOf([
            outboxEventOf(
                1,
                CalendarTaskReminderDueEvent.EVENT_NAME,
                BY_THE_APP,
                {
                    ownerId: PARTNER_A,
                    audience,
                    visibility,
                    title: 'Arroser',
                },
            ),
        ]);
    const notification = (
        excludedPartnerId: string | null,
        recipientId: string | null,
    ) => [
        {
            coupleId: COUPLE_ID,
            kind: REMINDER,
            category: null,
            excludedPartnerId,
            recipientId,
            title: 'Arroser',
            detail: null,
            path: '/agenda',
        },
    ];

    it.each([
        [
            '« Moi », its author',
            'OWNER',
            'SHARED',
            notification(null, PARTNER_A),
        ],
        [
            '« Toi », the other partner',
            'PARTNER',
            'SHARED',
            notification(PARTNER_A, null),
        ],
        [
            '« Nous deux », both partners',
            'BOTH',
            'SHARED',
            notification(null, null),
        ],
        [
            '« rien que pour moi », its author only',
            'OWNER',
            'PRIVATE',
            notification(null, PARTNER_A),
        ],
    ])('rings %s, with the title', (_label, audience, visibility, expected) => {
        expect(reminderOf(audience, visibility)).toEqual(expected);
    });

    it('rings each task once, two tasks of the same minute both', () => {
        const event = (eventNumber: number, title: string) =>
            outboxEventOf(
                eventNumber,
                CalendarTaskReminderDueEvent.EVENT_NAME,
                BY_THE_APP,
                {
                    ownerId: PARTNER_B,
                    audience: 'BOTH',
                    visibility: 'SHARED',
                    title,
                },
            );
        expect(
            pushNotificationsOf([
                event(1, 'Arroser'),
                event(2, 'Arroser'),
                event(3, 'Chat'),
            ]).map(({ title }) => title),
        ).toEqual(['Arroser', 'Chat']);
    });

    it.each([
        [
            'a reminder without data',
            CalendarTaskReminderDueEvent.EVENT_NAME,
            null,
        ],
        [
            'a reminder with text data',
            CalendarTaskReminderDueEvent.EVENT_NAME,
            'Arroser',
        ],
        [
            'a reminder without title',
            CalendarTaskReminderDueEvent.EVENT_NAME,
            { ownerId: PARTNER_A, audience: 'BOTH', visibility: 'SHARED' },
        ],
        [
            'a reminder of an unknown audience',
            CalendarTaskReminderDueEvent.EVENT_NAME,
            {
                ownerId: PARTNER_A,
                audience: 'NOBODY',
                visibility: 'SHARED',
                title: 'Arroser',
            },
        ],
        [
            'a created task',
            CalendarTaskCreatedEvent.EVENT_NAME,
            { ownerId: PARTNER_A, visibility: 'SHARED' },
        ],
        ['a checked task', CalendarTaskCheckedEvent.EVENT_NAME, null],
    ])('notifies nobody for %s', (_label, eventName, data) => {
        expect(notificationsOf(eventName, data)).toEqual([]);
    });
});
