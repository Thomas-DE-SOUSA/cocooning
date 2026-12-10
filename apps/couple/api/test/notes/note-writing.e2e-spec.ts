import { setTimeout as delay } from 'node:timers/promises';
import { readNoteEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { NoteWrittenEvent } from '@cocooning/couple-server-business-logic/notes';
import { openEditor } from './collaboration-editor';
import { ListRequests } from './list-requests';
import { NotesTestApp } from './notes-test-app';
import { COUPLE_ID, PARTNER_A, PARTNER_B } from './notes-test-data';
import { partnerSessionToken } from '../shared/app/session-token';

const POLL_MS = 50;
const POLL_ATTEMPTS = 60;

describe('Feature: the writing in a common list is told to the other partner (R16 of messaging, decision 0081)', () => {
    const notes = new NotesTestApp();
    const lists = new ListRequests((userId) => notes.as(userId));
    let url: string;

    beforeAll(async () => {
        await notes.start();
        url = await notes.collaborationUrl();
    });
    afterAll(() => notes.stop());
    beforeEach(() => notes.reset());

    const as = (userId: string) =>
        partnerSessionToken(userId, notes.clock.now());

    // The channel stores after a short debounce: read again until the count lands, then the outbox.
    const storedCount = async (
        noteId: string,
        expected: number,
        attemptsLeft = POLL_ATTEMPTS,
    ): Promise<number | null> => {
        const row = await notes.prisma.includingDeleted.note.findFirst({
            where: { id: noteId },
            select: { openItemCount: true },
        });
        const count = row === null ? null : row.openItemCount;
        if (count === expected || attemptsLeft === 0) return count;
        await delay(POLL_MS);
        return storedCount(noteId, expected, attemptsLeft - 1);
    };

    const writtenEvents = async (noteId: string) =>
        (await readNoteEvents(notes.prisma, noteId)).filter(
            (event) => event.eventName === NoteWrittenEvent.EVENT_NAME,
        );

    it('writes a written event by the partner who wrote, with the title, in the transaction of the content', async () => {
        const noteId = await lists.createdListId(PARTNER_A, 'Noël');
        const writer = await openEditor(url, noteId, as(PARTNER_B));
        writer.writeTaskList([false]);
        writer.close();
        expect(await storedCount(noteId, 1)).toBe(1);
        expect(await writtenEvents(noteId)).toEqual([
            {
                eventName: NoteWrittenEvent.EVENT_NAME,
                coupleId: COUPLE_ID,
                aggregateId: noteId,
                userId: PARTNER_B,
                version: 2,
                published: false,
                eventData: { visibility: 'SHARED', title: 'Noël' },
            },
        ]);
    });

    it('writes no written event for a private list (R13 of messaging)', async () => {
        const noteId = await lists.createdListId(
            PARTNER_A,
            'Cadeaux',
            'PRIVATE',
        );
        const writer = await openEditor(url, noteId, as(PARTNER_A));
        writer.writeTaskList([false, false]);
        writer.close();
        expect(await storedCount(noteId, 2)).toBe(2);
        expect(await writtenEvents(noteId)).toEqual([]);
    });
});
