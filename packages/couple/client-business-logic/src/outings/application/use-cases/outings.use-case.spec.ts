import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { FakeOutingsGateway } from '../../../testing/fake-outings.gateway';
import {
    A_PLANNED_OUTING_LIST,
    AN_OUTING,
    AN_OUTING_MEMORY_LIST,
} from '../../../testing/outings-fixtures';
import { CreateOutingUseCase } from './create-outing.use-case';
import { DeleteOutingUseCase } from './delete-outing.use-case';
import { EditOutingMemoryUseCase } from './edit-outing-memory.use-case';
import { EditOutingUseCase } from './edit-outing.use-case';
import { GetOutingUseCase } from './get-outing.use-case';
import { ListOutingMemoriesUseCase } from './list-outing-memories.use-case';
import { ListPlannedOutingsUseCase } from './list-planned-outings.use-case';
import { MakeOutingPrivateUseCase } from './make-outing-private.use-case';
import { MarkOutingDoneUseCase } from './mark-outing-done.use-case';
import { RevisitOutingUseCase } from './revisit-outing.use-case';
import { ShareOutingUseCase } from './share-outing.use-case';

const OUTING_ID = AN_OUTING.outingId;
const MEMORY_ID = 'memory-1';
const FORM = {
    labelId: AN_OUTING.labelId,
    name: 'Da Mimmo',
    address: null,
    countryCode: null,
    latitude: null,
    longitude: null,
    priceRange: 'MEDIUM' as const,
    fixedPrice: 1500,
    cuisine: 'Italien',
    link: null,
    note: null,
    visibility: 'PRIVATE' as const,
};
const DETAILS = {
    labelId: AN_OUTING.labelId,
    name: 'Da Mimmo',
    address: null,
    countryCode: null,
    latitude: null,
    longitude: null,
    priceRange: 'MEDIUM',
    fixedPriceCents: 1500,
    cuisine: 'Italien',
    link: null,
    note: null,
};
const MEMORY = { day: '2026-12-07', note: 'Les pizzas' };
const RESERVED = {
    code: ApiErrorCodeEnum.FORBIDDEN,
    message: 'Outing reserved to its owner',
    backendCode: 'OUTING_RESERVED_TO_OWNER',
};

describe('Feature: the dates of the couple from the PWA', () => {
    let gateway: FakeOutingsGateway;

    beforeEach(() => {
        gateway = new FakeOutingsGateway();
    });

    it('lists the dates to do and « Souvenirs », then opens one (R1, R12)', async () => {
        await expect(
            new ListPlannedOutingsUseCase(gateway).execute(),
        ).resolves.toEqual(ok(A_PLANNED_OUTING_LIST));
        await expect(
            new ListOutingMemoriesUseCase(gateway).execute(),
        ).resolves.toEqual(ok(AN_OUTING_MEMORY_LIST));
        await new GetOutingUseCase(gateway).execute(OUTING_ID);
        expect(gateway.calls).toEqual([
            { operation: 'listPlanned' },
            { operation: 'listMemories' },
            { operation: 'get', outingId: OUTING_ID },
        ]);
    });

    it('creates with its visibility and edits without it, the price in cents (R1, R3, R4)', async () => {
        await new CreateOutingUseCase(gateway).execute(FORM, 'RESTAURANT');
        await new EditOutingUseCase(gateway).execute(
            OUTING_ID,
            FORM,
            'RESTAURANT',
        );
        expect(gateway.calls).toEqual([
            {
                operation: 'create',
                request: { ...DETAILS, visibility: 'PRIVATE' },
            },
            { operation: 'edit', outingId: OUTING_ID, request: DETAILS },
        ]);
    });

    it('sends no cuisine for a label other than Restaurant (R5)', async () => {
        await new EditOutingUseCase(gateway).execute(OUTING_ID, FORM, 'CUSTOM');
        expect(gateway.calls).toEqual([
            {
                operation: 'edit',
                outingId: OUTING_ID,
                request: { ...DETAILS, cuisine: null },
            },
        ]);
    });

    it('shares, makes private, deletes (R1, R2)', async () => {
        await new ShareOutingUseCase(gateway).execute(OUTING_ID);
        await new MakeOutingPrivateUseCase(gateway).execute(OUTING_ID);
        await expect(
            new DeleteOutingUseCase(gateway).execute(OUTING_ID),
        ).resolves.toEqual(ok(null));
        expect(gateway.calls.map(({ operation }) => operation)).toEqual([
            'share',
            'makePrivate',
            'delete',
        ]);
    });

    it('marks done, corrects the memory, goes back (R12, R14)', async () => {
        await new MarkOutingDoneUseCase(gateway).execute(
            OUTING_ID,
            MEMORY,
            'SHARED',
        );
        await new EditOutingMemoryUseCase(gateway).execute(
            OUTING_ID,
            MEMORY_ID,
            MEMORY,
        );
        await new RevisitOutingUseCase(gateway).execute(OUTING_ID);
        expect(gateway.calls).toEqual([
            {
                operation: 'markDone',
                outingId: OUTING_ID,
                request: { ...MEMORY, visibility: 'SHARED' },
            },
            {
                operation: 'editMemory',
                outingId: OUTING_ID,
                outingMemoryId: MEMORY_ID,
                request: MEMORY,
            },
            { operation: 'revisit', outingId: OUTING_ID },
        ]);
    });

    it('keeps the memory for me when I choose it (R13)', async () => {
        await new MarkOutingDoneUseCase(gateway).execute(
            OUTING_ID,
            MEMORY,
            'PRIVATE',
        );
        expect(gateway.calls).toEqual([
            {
                operation: 'markDone',
                outingId: OUTING_ID,
                request: { ...MEMORY, visibility: 'PRIVATE' },
            },
        ]);
    });

    it('returns the refusal of the API unchanged (R2)', async () => {
        gateway.givenRefusal(RESERVED);
        await expect(
            new MakeOutingPrivateUseCase(gateway).execute(OUTING_ID),
        ).resolves.toEqual(fail(RESERVED));
    });
});
