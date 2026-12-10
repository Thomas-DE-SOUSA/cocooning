import {
    NotificationCategoryEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    CalendarEventCreatedEvent,
    CalendarEventDeletedEvent,
    CalendarEventEditedEvent,
    CalendarEventMadePrivateEvent,
    CalendarTaskCheckedEvent,
    CalendarTaskCreatedEvent,
    CalendarTaskDeletedEvent,
    CalendarTaskEditedEvent,
    CalendarTaskUncheckedEvent,
} from '../../../agenda/domain/events';
import { PARTNER_A } from '../../__tests__/fixtures/messaging-test.data';
import {
    notificationsOfOne,
    toPartnerOfA,
} from '../../__tests__/fixtures/messaging-test.rules';

const { AGENDA } = NotificationCategoryEnum;
const SATURDAY = '2026-12-12';
const fact = (visibility: string, title = 'Dîner chez Léa') => ({
    visibility,
    title,
    day: SATURDAY,
});

describe('Feature: what the gestures on the agenda notify (R12 to R17 of messaging)', () => {
    describe('Scenario: an event of the couple, by its title and its day', () => {
        it.each([
            [
                'created',
                CalendarEventCreatedEvent.EVENT_NAME,
                PushNotificationKindEnum.CALENDAR_EVENT_ADDED,
            ],
            [
                'edited',
                CalendarEventEditedEvent.EVENT_NAME,
                PushNotificationKindEnum.CALENDAR_EVENT_EDITED,
            ],
            [
                'deleted',
                CalendarEventDeletedEvent.EVENT_NAME,
                PushNotificationKindEnum.CALENDAR_EVENT_DELETED,
            ],
        ])(
            'rings the other partner for an event %s, on its day',
            (_label, eventName, kind) => {
                const data = { ownerId: PARTNER_A, ...fact('SHARED') };
                expect(notificationsOfOne(eventName, data)).toEqual(
                    toPartnerOfA(
                        kind,
                        AGENDA,
                        'Dîner chez Léa',
                        `/agenda?day=${SATURDAY}`,
                        { day: SATURDAY },
                    ),
                );
            },
        );
    });

    describe('Scenario: a task of the couple, by its title, on the agenda of its day', () => {
        it.each([
            [
                'created',
                CalendarTaskCreatedEvent.EVENT_NAME,
                PushNotificationKindEnum.CALENDAR_TASK_ADDED,
            ],
            [
                'edited',
                CalendarTaskEditedEvent.EVENT_NAME,
                PushNotificationKindEnum.CALENDAR_TASK_EDITED,
            ],
            [
                'deleted',
                CalendarTaskDeletedEvent.EVENT_NAME,
                PushNotificationKindEnum.CALENDAR_TASK_DELETED,
            ],
            [
                'checked',
                CalendarTaskCheckedEvent.EVENT_NAME,
                PushNotificationKindEnum.CALENDAR_TASK_CHECKED,
            ],
        ])(
            'rings the other partner for a task %s',
            (_label, eventName, kind) => {
                expect(
                    notificationsOfOne(eventName, fact('SHARED', 'Arroser')),
                ).toEqual(
                    toPartnerOfA(
                        kind,
                        AGENDA,
                        'Arroser',
                        `/agenda?day=${SATURDAY}`,
                    ),
                );
            },
        );

        it('opens the agenda of today for a task whose day is unreadable', () => {
            expect(
                notificationsOfOne(CalendarTaskCheckedEvent.EVENT_NAME, {
                    visibility: 'SHARED',
                    title: 'Arroser',
                    day: '12/12',
                }),
            ).toEqual(
                toPartnerOfA(
                    PushNotificationKindEnum.CALENDAR_TASK_CHECKED,
                    AGENDA,
                    'Arroser',
                    '/agenda',
                ),
            );
        });
    });

    describe('Scenario: R13, what is private or undone tells nobody', () => {
        it.each([
            ['an edited private event', CalendarEventEditedEvent.EVENT_NAME],
            ['a deleted private event', CalendarEventDeletedEvent.EVENT_NAME],
            ['an event made private', CalendarEventMadePrivateEvent.EVENT_NAME],
            ['a created private task', CalendarTaskCreatedEvent.EVENT_NAME],
            ['a checked private task', CalendarTaskCheckedEvent.EVENT_NAME],
            ['an unchecked task', CalendarTaskUncheckedEvent.EVENT_NAME],
        ])('notifies nobody for %s', (_label, eventName) => {
            expect(notificationsOfOne(eventName, fact('PRIVATE'))).toEqual([]);
        });
    });
});
