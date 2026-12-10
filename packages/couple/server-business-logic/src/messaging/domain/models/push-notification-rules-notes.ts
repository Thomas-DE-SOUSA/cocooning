import {
    NotificationCategoryEnum,
    NoteVisibilityEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    NoteCreatedEvent,
    NoteDeletedEvent,
    NoteSharedEvent,
    NoteWrittenEvent,
} from '../../../notes/domain/events';
import { NOTE_WRITING_DIGEST_KEY_PREFIX } from './notification-digest';
import { notePathOf, titleOf } from './notification-paths';
import { createdWith } from './push-notification-conditions';
import { noteShared, thingNoticeOf } from './push-notification-notices';
import {
    digestedToPartner,
    type NotificationRule,
    toPartner,
} from './push-notification-rules';

// R13: a private note or list tells nobody.
const shared = createdWith(NoteVisibilityEnum.SHARED);

// R16: the writing in a shared note, grouped by note, at most once an hour (« Noël a été modifiée »).
const noteWritten: NotificationRule = digestedToPartner(
    ({ aggregateId, data }) =>
        shared(data)
            ? {
                  key: `${NOTE_WRITING_DIGEST_KEY_PREFIX}${aggregateId}`,
                  kind: PushNotificationKindEnum.NOTE_WRITTEN,
                  category: NotificationCategoryEnum.NOTES,
                  title: titleOf(data),
                  path: notePathOf(aggregateId),
                  count: 1,
                  name: null,
              }
            : null,
);

// R12 of messaging: a common list or note created, shared, deleted or written in.
export const NOTES_RULES: ReadonlyArray<[string, NotificationRule]> = [
    [NoteCreatedEvent.EVENT_NAME, toPartner(noteShared, shared)],
    [NoteSharedEvent.EVENT_NAME, toPartner(noteShared)],
    [
        NoteDeletedEvent.EVENT_NAME,
        toPartner(
            thingNoticeOf(
                PushNotificationKindEnum.NOTE_DELETED,
                NotificationCategoryEnum.NOTES,
                () => WebRouterEnum.NOTE_LISTS,
            ),
            shared,
        ),
    ],
    [NoteWrittenEvent.EVENT_NAME, noteWritten],
];
