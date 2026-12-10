import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type NoteEventParams,
    type NoteFactData,
    toDomainEventParams,
} from './note-event-params';

export class NoteSharedEvent extends DomainEventBase<NoteFactData> {
    static readonly EVENT_NAME = 'notes.note.shared' as const;

    constructor(params: NoteEventParams<NoteFactData>) {
        super(toDomainEventParams(NoteSharedEvent.EVENT_NAME, params));
    }
}
