import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingsGateway } from '../../domain/ports/outings.gateway';

// R1: one date I see; the other's private date is NOT_FOUND (OUTING_NOT_FOUND), like an unknown one.
export class GetOutingUseCase {
    constructor(private readonly outingsGateway: OutingsGateway) {}

    execute(outingId: string): Promise<Result<OutingResponse, ApiError>> {
        return this.outingsGateway.get(outingId);
    }
}
