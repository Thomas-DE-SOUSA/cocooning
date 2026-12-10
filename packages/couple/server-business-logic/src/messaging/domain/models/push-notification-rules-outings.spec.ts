import {
    NotificationCategoryEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    OutingCreatedEvent,
    OutingDeletedEvent,
    OutingEditedEvent,
    OutingLabelCreatedEvent,
    OutingMadePrivateEvent,
    OutingMarkedDoneEvent,
    OutingMemoryEditedEvent,
    OutingPhotoAddedEvent,
    OutingRevisitedEvent,
    OutingSharedEvent,
} from '../../../outings/domain/events';
import { AGGREGATE_ID } from '../../__tests__/fixtures/messaging-test.push-data';
import {
    notificationsOfOne,
    toPartnerOfA,
} from '../../__tests__/fixtures/messaging-test.rules';

const { OUTINGS } = NotificationCategoryEnum;
const kinds = PushNotificationKindEnum;
const fact = (visibility: string) => ({ visibility, title: 'Da Mimmo' });

describe('Feature: what the dates of « Nos dates » notify (R12, R13 of messaging)', () => {
    it.each([
        ['added', OutingCreatedEvent.EVENT_NAME, kinds.OUTING_ADDED],
        ['shared', OutingSharedEvent.EVENT_NAME, kinds.OUTING_ADDED],
        ['edited', OutingEditedEvent.EVENT_NAME, kinds.OUTING_EDITED],
        ['done', OutingMarkedDoneEvent.EVENT_NAME, kinds.OUTING_DONE],
        ['revisited', OutingRevisitedEvent.EVENT_NAME, kinds.OUTING_REVISITED],
        [
            'with a memory edited',
            OutingMemoryEditedEvent.EVENT_NAME,
            kinds.OUTING_MEMORY_EDITED,
        ],
        [
            'with a photo added',
            OutingPhotoAddedEvent.EVENT_NAME,
            kinds.OUTING_PHOTO_ADDED,
        ],
    ])(
        'rings the other partner for a date %s, on its page',
        (_label, eventName, kind) => {
            expect(notificationsOfOne(eventName, fact('SHARED'))).toEqual(
                toPartnerOfA(
                    kind,
                    OUTINGS,
                    'Da Mimmo',
                    `/dates/${AGGREGATE_ID}`,
                ),
            );
        },
    );

    it('rings the other partner for a date deleted, on the Dates tab', () => {
        expect(
            notificationsOfOne(OutingDeletedEvent.EVENT_NAME, fact('SHARED')),
        ).toEqual(
            toPartnerOfA(kinds.OUTING_DELETED, OUTINGS, 'Da Mimmo', '/dates'),
        );
    });

    it.each([
        ['a date of « Mes dates » added', OutingCreatedEvent.EVENT_NAME],
        ['a private date edited', OutingEditedEvent.EVENT_NAME],
        ['a date made private', OutingMadePrivateEvent.EVENT_NAME],
        ['a private date done', OutingMarkedDoneEvent.EVENT_NAME],
        ['a photo of a private date', OutingPhotoAddedEvent.EVENT_NAME],
        ['a label', OutingLabelCreatedEvent.EVENT_NAME],
    ])('R13: notifies nobody for %s', (_label, eventName) => {
        expect(notificationsOfOne(eventName, fact('PRIVATE'))).toEqual([]);
    });
});
