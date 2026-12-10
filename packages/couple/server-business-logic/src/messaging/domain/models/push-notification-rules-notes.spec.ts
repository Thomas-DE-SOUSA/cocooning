import {
    NotificationCategoryEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    NoteDeletedEvent,
    NoteMadePrivateEvent,
    NoteWrittenEvent,
} from '../../../notes/domain/events';
import {
    COUPLE_ID,
    PARTNER_A,
} from '../../__tests__/fixtures/messaging-test.data';
import { AGGREGATE_ID } from '../../__tests__/fixtures/messaging-test.push-data';
import {
    notificationsOfOne,
    planOfOne,
    toPartnerOfA,
} from '../../__tests__/fixtures/messaging-test.rules';

const fact = (visibility: string) => ({ visibility, title: 'Noël' });

describe('Feature: what the common lists and notes notify (R12, R13, R16 of messaging)', () => {
    it('rings the other partner for a common list deleted, on the Lists tab', () => {
        expect(
            notificationsOfOne(NoteDeletedEvent.EVENT_NAME, fact('SHARED')),
        ).toEqual(
            toPartnerOfA(
                PushNotificationKindEnum.NOTE_DELETED,
                NotificationCategoryEnum.NOTES,
                'Noël',
                '/lists',
            ),
        );
    });

    it('groups the writing in a common list under its key, by its title, never ringing at once', () => {
        expect(planOfOne(NoteWrittenEvent.EVENT_NAME, fact('SHARED'))).toEqual({
            notifications: [],
            gestures: [
                {
                    coupleId: COUPLE_ID,
                    actorId: PARTNER_A,
                    key: `NOTE:${AGGREGATE_ID}`,
                    kind: PushNotificationKindEnum.NOTE_WRITTEN,
                    category: NotificationCategoryEnum.NOTES,
                    title: 'Noël',
                    path: `/lists/${AGGREGATE_ID}`,
                    count: 1,
                    name: null,
                },
            ],
        });
    });

    it.each([
        ['a private list deleted', NoteDeletedEvent.EVENT_NAME],
        ['a list made private', NoteMadePrivateEvent.EVENT_NAME],
        ['the writing in a private note', NoteWrittenEvent.EVENT_NAME],
    ])('R13: notifies nobody for %s', (_label, eventName) => {
        expect(planOfOne(eventName, fact('PRIVATE'))).toEqual({
            notifications: [],
            gestures: [],
        });
    });
});
