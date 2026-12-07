import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    InstantPhotoContentTypeEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import type { Outing } from '../../domain/models/outing.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    PNG_PHOTO,
    UNKNOWN_ID,
} from '../../__tests__/fixtures/outings-test.data';

describe('Feature: read the photo of a memory (R1, R12)', () => {
    let ctx: OutingsTestContext;
    let outing: Outing;
    let memoryId: string;

    beforeEach(async () => {
        ctx = new OutingsTestContext();
        const [restaurant] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel];
        outing = ctx.givenOutingOf(AS_A, restaurant, {}, { done: true });
        memoryId = outing.toSnapshot().memories[0]?.id ?? '';
        await ctx.setOutingMemoryPhotoUseCase().execute(AS_A, {
            outingId: outing.id.getValue(),
            outingMemoryId: memoryId,
            content: PNG_PHOTO,
        });
    });
    afterEach(() => OutingId.resetForTests());

    const read = (context: ExecutionContext, outingMemoryId = memoryId) =>
        ctx.getOutingMemoryPhotoFileUseCase().execute(context, {
            outingId: outing.id.getValue(),
            outingMemoryId,
        });

    it('gives both partners the bytes, typed as stored', async () => {
        const expected = {
            content: PNG_PHOTO,
            contentType: InstantPhotoContentTypeEnum.PNG,
        };
        await expect(read(AS_A)).resolves.toEqual(expected);
        await expect(read(AS_B)).resolves.toEqual(expected);
    });

    it('answers not found to the partner once the author made the date private again (R14, R2)', async () => {
        const command = { outingId: outing.id.getValue() };
        await ctx.revisitOutingUseCase().execute(AS_A, command);
        await ctx.makeOutingPrivateUseCase().execute(AS_A, command);
        expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
            visibility: OutingVisibilityEnum.PRIVATE,
        });
        await expect(read(AS_B)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
        });
        await expect(read(AS_A)).resolves.toMatchObject({ content: PNG_PHOTO });
    });

    it.each([
        [
            'another couple',
            AS_STRANGER,
            (): string => memoryId,
            OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
        ],
        [
            'an unknown memory',
            AS_A,
            (): string => UNKNOWN_ID,
            OutingsExceptionCodeEnum.OUTING_MEMORY_NOT_FOUND,
        ],
    ])('refuses %s', async (_label, context, memoryOf, code) => {
        await expect(read(context, memoryOf())).rejects.toMatchObject({
            code,
        });
    });
});
