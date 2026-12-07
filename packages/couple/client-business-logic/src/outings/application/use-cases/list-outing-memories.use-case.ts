import type { OutingListResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingsGateway } from '../../domain/ports/outings.gateway';

// R12: « Souvenirs », the dates done, the most recent memory first.
export class ListOutingMemoriesUseCase {
    constructor(private readonly outingsGateway: OutingsGateway) {}

    execute(): Promise<Result<OutingListResponse, ApiError>> {
        return this.outingsGateway.listMemories();
    }
}
