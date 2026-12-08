import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { OUTING_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/outings';
import { ok } from '@cocooning/shared-kernel/utils';
import { ServerActionOutingCommandGateway } from './server-action-outing-command.gateway';

const OUTING_ID = '01936b2e-7c4a-7000-8000-000000000b11';
const MEMORY_ID = '01936b2e-7c4a-7000-8000-000000000b21';
const rejects = () => Promise.reject(new TypeError('Failed to fetch'));

describe('Feature: the commands of a date through the server actions', () => {
    it('gives each action its ids, and the memory photo in a FormData', async () => {
        const sent: string[] = [];
        const gateway = new ServerActionOutingCommandGateway({
            delete: (id) => (
                sent.push(`delete:${id}`),
                Promise.resolve(ok(null))
            ),
            revisit: (id) => (
                sent.push(`revisit:${id}`),
                Promise.resolve(ok(null))
            ),
            markDone: (id, form, visibility, known) => (
                sent.push(
                    `markDone:${id}:${form.day}:${visibility}:${known.length}`,
                ),
                Promise.resolve(ok(MEMORY_ID))
            ),
            uploadMemoryPhoto: (id, memoryId, form) => {
                const photo = form.get(OUTING_PHOTO_FORM_FIELD);
                sent.push(
                    `photo:${id}:${memoryId}:${photo instanceof File ? photo.name : ''}`,
                );
                return Promise.resolve(ok(null));
            },
        });

        await gateway.delete(OUTING_ID);
        await gateway.revisit(OUTING_ID);
        expect(
            await gateway.markDone(
                OUTING_ID,
                { day: '2026-12-06', note: '' },
                'PRIVATE',
                [],
            ),
        ).toEqual(ok(MEMORY_ID));
        await gateway.uploadMemoryPhoto(
            OUTING_ID,
            MEMORY_ID,
            new File(['x'], 'soir.jpg'),
        );

        expect(sent).toEqual([
            `delete:${OUTING_ID}`,
            `revisit:${OUTING_ID}`,
            `markDone:${OUTING_ID}:2026-12-06:PRIVATE:0`,
            `photo:${OUTING_ID}:${MEMORY_ID}:soir.jpg`,
        ]);
    });

    it('turns an action that rejects into a network error', async () => {
        const gateway = new ServerActionOutingCommandGateway({
            delete: rejects,
            revisit: rejects,
            markDone: rejects,
            uploadMemoryPhoto: rejects,
        });

        const result = await gateway.delete(OUTING_ID);

        expect(result.success ? null : result.error.code).toBe(
            ApiErrorCodeEnum.NETWORK_ERROR,
        );
    });
});
