import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import type { NoteDocument } from '../../../domain/models/note-document';
import { NoteContentRepository } from '../../../domain/ports/note-content.repository';
import type { NoteInMemoryRepository } from './note-in-memory.repository';

const keyOf = (coupleId: string, noteId: string): string =>
    `${coupleId}/${noteId}`;

// Mimics the adapter: the content lives on the note row, so a note of another couple or a deleted one has none.
export class NoteContentInMemoryRepository extends NoteContentRepository {
    private contents: ReadonlyMap<string, Uint8Array> = new Map();
    // The events written with the content, as the adapter appends them to note_event.
    persistedEvents: ReadonlyArray<DomainEvent> = [];

    constructor(private readonly noteRepository: NoteInMemoryRepository) {
        super();
    }

    override findContent(
        coupleId: string,
        noteId: string,
    ): Promise<Uint8Array | null> {
        return Promise.resolve(
            this.contents.get(keyOf(coupleId, noteId)) ?? null,
        );
    }

    override saveContent(
        coupleId: string,
        noteId: string,
        document: NoteDocument,
    ): Promise<void> {
        const live = this.noteRepository.storedSnapshots.some(
            (snapshot) =>
                snapshot.coupleId === coupleId &&
                snapshot.id === noteId &&
                snapshot.metadata.deletedAt === null,
        );
        if (live) {
            this.contents = new Map([
                ...this.contents,
                [keyOf(coupleId, noteId), Uint8Array.from(document.content)],
            ]);
            this.noteRepository.recordOpenItems(
                coupleId,
                noteId,
                document.openItemCount,
            );
            this.persistedEvents = [
                ...this.persistedEvents,
                ...document.events,
            ];
        }
        return Promise.resolve();
    }
}
