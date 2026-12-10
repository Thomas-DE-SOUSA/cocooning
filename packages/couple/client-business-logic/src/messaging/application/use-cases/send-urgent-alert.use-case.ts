import type { UrgentAlertResponse } from '@cocooning/couple-contract/messaging';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiRefusal } from '../../../shared/api-refusal';
import type { UrgentAlertGateway } from '../../domain/ports/urgent-alert.gateway';

// R19: one touch sends the urgent alert; the answer says how many phones of the partner it reached.
export class SendUrgentAlertUseCase {
    constructor(private readonly urgentAlertGateway: UrgentAlertGateway) {}

    execute(): Promise<Result<UrgentAlertResponse, ApiRefusal>> {
        return this.urgentAlertGateway.sendUrgentAlert();
    }
}
