import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type NoteEventParams,
    type NoteFactData,
    toDomainEventParams,
} from './note-event-params';

// R16 of messaging (decision 0081): a partner wrote in a shared note, by the connection whose save it is; never the content.
export class NoteWrittenEvent extends DomainEventBase<NoteFactData> {
    static readonly EVENT_NAME = 'notes.note.written' as const;

    constructor(params: NoteEventParams<NoteFactData>) {
        super(toDomainEventParams(NoteWrittenEvent.EVENT_NAME, params));
    }
}
