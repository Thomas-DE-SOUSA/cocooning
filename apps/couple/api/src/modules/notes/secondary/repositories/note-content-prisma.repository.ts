import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    NoteContentRepository,
    type NoteDocument,
} from '@cocooning/couple-server-business-logic/notes';
import { Logger, UnitOfWork } from '@cocooning/shared-kernel/ports';
import { appendNoteEvents } from './note-event-prisma.writer';

// The Yjs state and its count of unchecked items (R28) live on the note row; the soft-delete extension skips a deleted note, whose write then changes nothing.
@Injectable()
export class NoteContentPrismaRepository extends NoteContentRepository {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly unitOfWork: UnitOfWork,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(NoteContentPrismaRepository.name);
    }

    override async findContent(
        coupleId: string,
        noteId: string,
    ): Promise<Uint8Array | null> {
        try {
            const row = await this.prismaService.current.note.findFirst({
                where: { coupleId, id: noteId },
                select: { contentState: true },
            });
            if (row === null || row.contentState === null) return null;
            return new Uint8Array(row.contentState);
        } catch (error) {
            this.logger.error('Failed to load note content', { noteId, error });
            throw error;
        }
    }

    // The content itself never reaches a log (core.md rule 33); the writing told to the other goes to note_event with it.
    override async saveContent(
        coupleId: string,
        noteId: string,
        document: NoteDocument,
        now: Date,
    ): Promise<void> {
        try {
            await this.unitOfWork.run(async () => {
                const tx = this.prismaService.current;
                await tx.note.updateMany({
                    where: { coupleId, id: noteId },
                    data: {
                        contentState: Uint8Array.from(document.content),
                        openItemCount: document.openItemCount,
                        updatedAt: now,
                    },
                });
                await appendNoteEvents(tx, noteId, document.events);
            });
        } catch (error) {
            this.logger.error('Failed to save note content', { noteId, error });
            throw error;
        }
    }
}
