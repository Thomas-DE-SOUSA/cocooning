import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingLabelsGateway } from '../../domain/ports/outing-labels.gateway';
import type { OutingLabelForm } from '../schemas/outing-label-form.zod';

// R7: either partner renames and recolours a label in one edit, Restaurant included.
export class EditOutingLabelUseCase {
    constructor(private readonly outingLabelsGateway: OutingLabelsGateway) {}

    execute(
        outingLabelId: string,
        form: OutingLabelForm,
    ): Promise<Result<OutingLabelResponse, ApiError>> {
        return this.outingLabelsGateway.edit(outingLabelId, form);
    }
}
