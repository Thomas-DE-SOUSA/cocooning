import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { NoteChecklistReader } from '../../domain/ports/note-checklist.reader';
import type { NoteContentRepository } from '../../domain/ports/note-content.repository';
import type { NoteWritingService } from '../../domain/services/note-writing.service';

export type SaveNoteDocumentCommand = {
    readonly noteId: string;
    readonly content: Uint8Array;
};

// Access was checked when the editor connected (AuthorizeNoteDocumentUseCase); the write stays within the couple.
// R28: the unchecked items are counted at each save, for every note, and stored with the content.
// Decision 0081: the writing in a shared note is written with it, for the relay; no in-process publication, no aggregate.
export class SaveNoteDocumentUseCase {
    constructor(
        private readonly noteContentRepository: NoteContentRepository,
        private readonly noteWritingService: NoteWritingService,
        private readonly noteChecklistReader: NoteChecklistReader,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(
        context: ExecutionContext,
        command: SaveNoteDocumentCommand,
    ): Promise<void> {
        const now = this.dateTimeProvider.now();
        const openItemCount = this.noteChecklistReader.countOpenItems(
            command.noteId,
            command.content,
        );
        const events = await this.noteWritingService.writingEventsOf(
            context,
            command.noteId,
            now,
        );
        await this.noteContentRepository.saveContent(
            context.coupleId,
            command.noteId,
            { content: command.content, openItemCount, events },
            now,
        );
    }
}
