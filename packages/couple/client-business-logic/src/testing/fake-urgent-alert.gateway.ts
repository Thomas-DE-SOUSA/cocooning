import type { UrgentAlertResponse } from '@cocooning/couple-contract/messaging';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { UrgentAlertGateway } from '../messaging/domain/ports/urgent-alert.gateway';
import type { ApiRefusal } from '../shared/api-refusal';

// R19: the partner has two phones subscribed.
export const AN_URGENT_ALERT_RESPONSE: UrgentAlertResponse = {
    deliveredCount: 2,
};

// The answer, or one refusal, answers every call; calls counts the alerts sent.
export class FakeUrgentAlertGateway extends UrgentAlertGateway {
    calls = 0;
    private answer: Result<UrgentAlertResponse, ApiRefusal> = ok(
        AN_URGENT_ALERT_RESPONSE,
    );

    givenDeliveredCount(deliveredCount: number): void {
        this.answer = ok({ deliveredCount });
    }

    givenRefusal(refusal: ApiRefusal): void {
        this.answer = fail(refusal);
    }

    override sendUrgentAlert(): Promise<
        Result<UrgentAlertResponse, ApiRefusal>
    > {
        this.calls += 1;
        return Promise.resolve(this.answer);
    }
}
