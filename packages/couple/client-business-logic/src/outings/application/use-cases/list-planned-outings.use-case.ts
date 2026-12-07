import type { OutingListResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingsGateway } from '../../domain/ports/outings.gateway';

// R1: the dates to do that I see, ours and my private ones, the newest first.
export class ListPlannedOutingsUseCase {
    constructor(private readonly outingsGateway: OutingsGateway) {}

    execute(): Promise<Result<OutingListResponse, ApiError>> {
        return this.outingsGateway.listPlanned();
    }
}
