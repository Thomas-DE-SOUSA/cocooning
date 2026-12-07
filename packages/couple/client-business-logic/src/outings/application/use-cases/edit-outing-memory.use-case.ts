import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingsGateway } from '../../domain/ports/outings.gateway';
import type { OutingMemoryForm } from '../schemas/outing-memory-form.zod';

// R12: the day and the word of a memory corrected; an unknown one is NOT_FOUND (OUTING_MEMORY_NOT_FOUND).
export class EditOutingMemoryUseCase {
    constructor(private readonly outingsGateway: OutingsGateway) {}

    execute(
        outingId: string,
        outingMemoryId: string,
        form: OutingMemoryForm,
    ): Promise<Result<OutingResponse, ApiError>> {
        return this.outingsGateway.editMemory(outingId, outingMemoryId, form);
    }
}
