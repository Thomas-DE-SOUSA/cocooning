import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingLabelsGateway } from '../../domain/ports/outing-labels.gateway';

// R8: never Restaurant (CONFLICT, OUTING_LABEL_UNDELETABLE), never a label on a date I see (CONFLICT,
// OUTING_LABEL_IN_USE); ApiError has no context, the screen counts those dates with countOutingsByLabel.
export class DeleteOutingLabelUseCase {
    constructor(private readonly outingLabelsGateway: OutingLabelsGateway) {}

    execute(outingLabelId: string): Promise<Result<null, ApiError>> {
        return this.outingLabelsGateway.delete(outingLabelId);
    }
}
