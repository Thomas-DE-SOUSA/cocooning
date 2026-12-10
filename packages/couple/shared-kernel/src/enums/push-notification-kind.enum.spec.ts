import { PushNotificationKindEnum } from './push-notification-kind.enum';

describe('Feature: the kinds of push notification', () => {
    describe('Scenario: listing the kinds', () => {
        it('has a message, the photo prompt, the reminder of a task and one kind per common gesture or digest (decision 0081), the urgent alert (decision 0083), each value equal to its key', () => {
            expect(PushNotificationKindEnum).toEqual({
                MESSAGE_RECEIVED: 'MESSAGE_RECEIVED',
                PHOTO_PROMPT_ISSUED: 'PHOTO_PROMPT_ISSUED',
                CALENDAR_EVENT_ADDED: 'CALENDAR_EVENT_ADDED',
                CALENDAR_EVENT_EDITED: 'CALENDAR_EVENT_EDITED',
                CALENDAR_EVENT_DELETED: 'CALENDAR_EVENT_DELETED',
                CALENDAR_TASK_ADDED: 'CALENDAR_TASK_ADDED',
                CALENDAR_TASK_EDITED: 'CALENDAR_TASK_EDITED',
                CALENDAR_TASK_DELETED: 'CALENDAR_TASK_DELETED',
                CALENDAR_TASK_CHECKED: 'CALENDAR_TASK_CHECKED',
                CALENDAR_TASK_REMINDER: 'CALENDAR_TASK_REMINDER',
                NOTE_SHARED: 'NOTE_SHARED',
                NOTE_DELETED: 'NOTE_DELETED',
                NOTE_WRITTEN: 'NOTE_WRITTEN',
                WISH_ADDED: 'WISH_ADDED',
                WISH_EDITED: 'WISH_EDITED',
                WISH_DELETED: 'WISH_DELETED',
                WISH_SET_ASIDE: 'WISH_SET_ASIDE',
                WISH_AVAILABLE_AGAIN: 'WISH_AVAILABLE_AGAIN',
                WISH_WITHDRAWN: 'WISH_WITHDRAWN',
                OUTING_ADDED: 'OUTING_ADDED',
                OUTING_EDITED: 'OUTING_EDITED',
                OUTING_DELETED: 'OUTING_DELETED',
                OUTING_DONE: 'OUTING_DONE',
                OUTING_REVISITED: 'OUTING_REVISITED',
                OUTING_MEMORY_EDITED: 'OUTING_MEMORY_EDITED',
                OUTING_PHOTO_ADDED: 'OUTING_PHOTO_ADDED',
                GROCERIES_HOME_CHANGED: 'GROCERIES_HOME_CHANGED',
                GROCERIES_CATALOG_CHANGED: 'GROCERIES_CATALOG_CHANGED',
                URGENT_ALERT: 'URGENT_ALERT',
            });
        });
    });
});
