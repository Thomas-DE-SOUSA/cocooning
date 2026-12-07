import type { OutingLabelListResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingLabelsGateway } from '../../domain/ports/outing-labels.gateway';

// R7: the labels of the couple, in creation order.
export class ListOutingLabelsUseCase {
    constructor(private readonly outingLabelsGateway: OutingLabelsGateway) {}

    execute(): Promise<Result<OutingLabelListResponse, ApiError>> {
        return this.outingLabelsGateway.list();
    }
}
