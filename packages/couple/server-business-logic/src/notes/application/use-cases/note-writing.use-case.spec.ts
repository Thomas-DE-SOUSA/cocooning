import { NoteWrittenEvent } from '../../domain/events/note-written.event';
import { NoteId } from '../../domain/value-objects/note-id.vo';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    NOW,
    NotesTestContext,
} from '../../__tests__/fixtures/notes-test.context';

const CONTENT = Uint8Array.from([1, 2, 3]);

describe('Feature: the writing in a note, told to the other partner (R16 of messaging, decision 0081)', () => {
    let ctx: NotesTestContext;

    beforeEach(() => {
        ctx = new NotesTestContext();
    });
    afterEach(() => NoteId.resetForTests());

    const save = (context: typeof AS_A, noteId: NoteId) =>
        ctx
            .saveNoteDocumentUseCase()
            .execute(context, { noteId: noteId.getValue(), content: CONTENT });

    describe('Scenario: the partner writes in a shared list', () => {
        it('writes one written event with the content, by the partner whose connection saved, with the title only', async () => {
            const list = ctx.givenListOf(AS_A);
            await save(AS_B, list.id);
            expect(ctx.noteContentRepository.persistedEvents).toEqual([
                {
                    eventId: '00000000-0000-7000-8000-000000000003',
                    eventName: NoteWrittenEvent.EVENT_NAME,
                    aggregateId: list.id.getValue(),
                    context: AS_B,
                    data: { visibility: 'SHARED', title: 'Carrefour' },
                    occurredAt: NOW,
                },
            ]);
            expect(ctx.noteRepository.persistedEvents).toEqual([]);
            expect(ctx.eventPublisher.published).toEqual([]);
        });
    });

    describe('Scenario: R13 of messaging, what tells nobody', () => {
        it('writes no event for a private note, even saved by its owner', async () => {
            const note = ctx.givenPrivateNoteOf(AS_A);
            await save(AS_A, note.id);
            expect(ctx.noteContentRepository.persistedEvents).toEqual([]);
        });

        it.each([
            ['the private note of the other', AS_B],
            ['a note of another couple', AS_STRANGER],
        ])('writes no event for %s', async (_label, context) => {
            const note = ctx.givenPrivateNoteOf(AS_A);
            await save(context, note.id);
            expect(ctx.noteContentRepository.persistedEvents).toEqual([]);
        });

        it('writes no event for a note deleted before the channel stored it', async () => {
            const note = ctx.givenNoteOf(AS_A);
            await ctx
                .deleteNoteUseCase()
                .execute(AS_A, { noteId: note.id.getValue() });
            await save(AS_B, note.id);
            expect(ctx.noteContentRepository.persistedEvents).toEqual([]);
        });
    });
});
