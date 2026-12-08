import type { AroundMeState } from '@cocooning/couple-client-business-logic/outings';
import { PhonePositionGateway } from '../ports/phone-position.gateway';

// The answer a scenario gives, held until `answer()` when the scenario looks at the « asking » step; each call logged.
export class FakePhonePositionGateway extends PhonePositionGateway {
    readonly calls: string[] = [];
    private answerGiven: AroundMeState | null = null;
    private pending: ((state: AroundMeState) => void) | null = null;

    givenAnswer(state: AroundMeState): void {
        this.answerGiven = state;
    }

    answer(state: AroundMeState): void {
        this.pending?.(state);
        this.pending = null;
    }

    override locate(): Promise<AroundMeState> {
        this.calls.push('locate');
        const given = this.answerGiven;
        if (given !== null) return Promise.resolve(given);
        return new Promise((resolve) => {
            this.pending = resolve;
        });
    }
}
