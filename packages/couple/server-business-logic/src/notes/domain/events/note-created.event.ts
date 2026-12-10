import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type NoteEventParams,
    type NoteFactData,
    toDomainEventParams,
} from './note-event-params';

export type NoteCreatedData = NoteFactData & {
    readonly ownerId: string;
};

// The content belongs to the couple: no event carries it (core.md rule 33); the title only for the notification.
export class NoteCreatedEvent extends DomainEventBase<NoteCreatedData> {
    static readonly EVENT_NAME = 'notes.note.created' as const;

    constructor(params: NoteEventParams<NoteCreatedData>) {
        super(toDomainEventParams(NoteCreatedEvent.EVENT_NAME, params));
    }
}
