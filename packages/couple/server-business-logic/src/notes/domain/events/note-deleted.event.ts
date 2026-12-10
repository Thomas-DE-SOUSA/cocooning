import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type NoteEventParams,
    type NoteFactData,
    toDomainEventParams,
} from './note-event-params';

export class NoteDeletedEvent extends DomainEventBase<NoteFactData> {
    static readonly EVENT_NAME = 'notes.note.deleted' as const;

    constructor(params: NoteEventParams<NoteFactData>) {
        super(toDomainEventParams(NoteDeletedEvent.EVENT_NAME, params));
    }
}
