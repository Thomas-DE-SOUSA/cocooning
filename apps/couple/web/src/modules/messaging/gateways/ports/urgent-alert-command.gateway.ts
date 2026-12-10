import type { ApiRefusal } from '@cocooning/couple-client-business-logic/shared';
import type { UrgentAlertResponse } from '@cocooning/couple-contract/messaging';
import type { Result } from '@cocooning/shared-kernel/utils';

// R19, R20: the urgent alert to every phone of the partner; a refusal keeps its seconds left.
export abstract class UrgentAlertCommandGateway {
    abstract send(): Promise<Result<UrgentAlertResponse, ApiRefusal>>;
}
