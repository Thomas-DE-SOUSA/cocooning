import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { NotificationPreferenceCommandGateway } from '../ports/notification-preference-command.gateway';

// Every switch succeeds unless a scenario refuses it; an answer can be held until the scenario releases it.
export class FakeNotificationPreferenceCommandGateway extends NotificationPreferenceCommandGateway {
    readonly calls: string[] = [];
    private refusal: ApiError | null = null;
    private held: (() => void) | null = null;
    private isHolding = false;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    givenHeldAnswer(): void {
        this.isHolding = true;
    }

    release(): void {
        this.held?.();
    }

    override set(
        category: NotificationCategory,
        enabled: boolean,
    ): Promise<Result<null, ApiError>> {
        this.calls.push(`${category}:${enabled}`);
        const answer = this.refusal === null ? ok(null) : fail(this.refusal);
        if (!this.isHolding) return Promise.resolve(answer);
        return new Promise((resolve) => {
            this.held = () => resolve(answer);
        });
    }
}
