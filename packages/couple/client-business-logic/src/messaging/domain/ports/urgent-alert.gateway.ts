import type { UrgentAlertResponse } from '@cocooning/couple-contract/messaging';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiRefusal } from '../../../shared/api-refusal';

// R19, R20: the urgent alert to every phone of the partner; a refusal keeps its context (the seconds left).
export abstract class UrgentAlertGateway {
    abstract sendUrgentAlert(): Promise<
        Result<UrgentAlertResponse, ApiRefusal>
    >;
}
