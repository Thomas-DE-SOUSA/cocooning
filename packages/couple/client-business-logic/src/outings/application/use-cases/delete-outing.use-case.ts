import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingsGateway } from '../../domain/ports/outings.gateway';

// R1: whoever sees the date deletes it, with its memories.
export class DeleteOutingUseCase {
    constructor(private readonly outingsGateway: OutingsGateway) {}

    execute(outingId: string): Promise<Result<null, ApiError>> {
        return this.outingsGateway.delete(outingId);
    }
}
