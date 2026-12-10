import {
    ApiErrorCodeEnum,
    type ApiRefusal,
} from '@cocooning/couple-client-business-logic/shared';
import type { UrgentAlertResponse } from '@cocooning/couple-contract/messaging';
import type { Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import { UrgentAlertCommandGateway } from '../ports/urgent-alert-command.gateway';

export type SendUrgentAlertAction = () => Promise<
    Result<UrgentAlertResponse, ApiRefusal>
>;

const UNREACHABLE: ApiRefusal = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Urgent alert server action unreachable',
    backendCode: null,
    context: null,
};

// A rejected action becomes NETWORK_ERROR (decision 0035).
export class ServerActionUrgentAlertCommandGateway extends UrgentAlertCommandGateway {
    constructor(private readonly action: SendUrgentAlertAction) {
        super();
    }

    override send(): Promise<Result<UrgentAlertResponse, ApiRefusal>> {
        return runServerAction(this.action, UNREACHABLE);
    }
}
