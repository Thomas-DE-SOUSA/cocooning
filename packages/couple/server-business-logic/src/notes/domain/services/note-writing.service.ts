import type {
    DomainEvent,
    ExecutionContext,
} from '@cocooning/shared-kernel/domain';
import type { NoteRepository } from '../ports/note.repository';

// R16 of messaging (decision 0081): the writing of the partner whose connection saves the document, told to the other
// for a shared note that partner sees; a deleted or private note tells nothing, and the save is never refused.
export class NoteWritingService {
    constructor(private readonly noteRepository: NoteRepository) {}

    async writingEventsOf(
        context: ExecutionContext,
        noteId: string,
        now: Date,
    ): Promise<ReadonlyArray<DomainEvent>> {
        const note = await this.noteRepository.findVisibleById(
            context.coupleId,
            context.userId,
            noteId,
        );
        if (note === null) return [];
        note.recordWriting(context.userId, now);
        return note.getDomainEvents();
    }
}
