import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type NoteEventParams,
    type NoteFactData,
    toDomainEventParams,
} from './note-event-params';

export class NoteMadePrivateEvent extends DomainEventBase<NoteFactData> {
    static readonly EVENT_NAME = 'notes.note.made-private' as const;

    constructor(params: NoteEventParams<NoteFactData>) {
        super(toDomainEventParams(NoteMadePrivateEvent.EVENT_NAME, params));
    }
}
