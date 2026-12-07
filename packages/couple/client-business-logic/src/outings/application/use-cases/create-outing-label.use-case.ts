import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingLabelsGateway } from '../../domain/ports/outing-labels.gateway';
import type { OutingLabelForm } from '../schemas/outing-label-form.zod';

// R7: either partner adds a label (« + Nouvelle »); past OUTING_LABEL_MAX_COUNT, CONFLICT (OUTING_LABEL_LIMIT_REACHED).
export class CreateOutingLabelUseCase {
    constructor(private readonly outingLabelsGateway: OutingLabelsGateway) {}

    execute(
        form: OutingLabelForm,
    ): Promise<Result<OutingLabelResponse, ApiError>> {
        return this.outingLabelsGateway.create(form);
    }
}
