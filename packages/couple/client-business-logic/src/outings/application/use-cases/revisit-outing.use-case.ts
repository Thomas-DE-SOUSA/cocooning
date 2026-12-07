import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingsGateway } from '../../domain/ports/outings.gateway';

// R14: « On y retourne », a date done back in the list with its memories.
export class RevisitOutingUseCase {
    constructor(private readonly outingsGateway: OutingsGateway) {}

    execute(outingId: string): Promise<Result<OutingResponse, ApiError>> {
        return this.outingsGateway.revisit(outingId);
    }
}
