import type { ApiRefusal } from '@cocooning/couple-client-business-logic/shared';
import type { UrgentAlertResponse } from '@cocooning/couple-contract/messaging';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { UrgentAlertCommandGateway } from '../ports/urgent-alert-command.gateway';

// Two phones reached unless a scenario says otherwise; an answer can be held until the scenario releases it.
export class FakeUrgentAlertCommandGateway extends UrgentAlertCommandGateway {
    calls = 0;
    private answer: Result<UrgentAlertResponse, ApiRefusal> = ok({
        deliveredCount: 2,
    });
    private held: (() => void) | null = null;
    private isHolding = false;

    givenDeliveredCount(deliveredCount: number): void {
        this.answer = ok({ deliveredCount });
    }

    givenRefusal(refusal: ApiRefusal): void {
        this.answer = fail(refusal);
    }

    givenHeldAnswer(): void {
        this.isHolding = true;
    }

    release(): void {
        this.held?.();
    }

    override send(): Promise<Result<UrgentAlertResponse, ApiRefusal>> {
        this.calls += 1;
        const answer = this.answer;
        if (!this.isHolding) return Promise.resolve(answer);
        return new Promise((resolve) => {
            this.held = () => resolve(answer);
        });
    }
}
