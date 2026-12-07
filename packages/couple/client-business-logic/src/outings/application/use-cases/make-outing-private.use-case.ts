import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingsGateway } from '../../domain/ports/outings.gateway';

// R2, R13: the author alone makes a shared date private (FORBIDDEN, OUTING_RESERVED_TO_OWNER), never a date done
// (CONFLICT, OUTING_STATUS_INVALID).
export class MakeOutingPrivateUseCase {
    constructor(private readonly outingsGateway: OutingsGateway) {}

    execute(outingId: string): Promise<Result<OutingResponse, ApiError>> {
        return this.outingsGateway.makePrivate(outingId);
    }
}
