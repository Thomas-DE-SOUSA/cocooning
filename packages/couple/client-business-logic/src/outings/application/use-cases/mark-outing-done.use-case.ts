import type { OutingResponse } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingsGateway } from '../../domain/ports/outings.gateway';
import type { OutingMemoryForm } from '../schemas/outing-memory-form.zod';

// R12, R13: « On l'a fait », a memory added; the date goes into « Souvenirs » and becomes ours.
export class MarkOutingDoneUseCase {
    constructor(private readonly outingsGateway: OutingsGateway) {}

    execute(
        outingId: string,
        form: OutingMemoryForm,
    ): Promise<Result<OutingResponse, ApiError>> {
        return this.outingsGateway.markDone(outingId, {
            ...form,
            // Decision 0074: the choice arrives with the screen lot
            visibility: OutingVisibilityEnum.SHARED,
        });
    }
}
