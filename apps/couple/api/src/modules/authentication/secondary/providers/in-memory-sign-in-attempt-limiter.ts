import { Injectable } from '@nestjs/common';
import { SignInAttemptLimiter } from '@cocooning/couple-server-business-logic/authentication';
import {
    SIGN_IN_ATTEMPT_LIMIT,
    SIGN_IN_ATTEMPT_WINDOW_MINUTES,
} from '@cocooning/couple-shared-kernel/limits';

const WINDOW_IN_MILLISECONDS = SIGN_IN_ATTEMPT_WINDOW_MINUTES * 60_000;

// One API instance runs (decision 0064): the attempts live in its memory and a restart forgets them.
@Injectable()
export class InMemorySignInAttemptLimiter extends SignInAttemptLimiter {
    private readonly attempts = new Map<string, ReadonlyArray<number>>();

    override admit(emailAddress: string, now: Date): boolean {
        const windowStart = now.getTime() - WINDOW_IN_MILLISECONDS;
        this.forgetAttemptsBefore(windowStart);
        const recent = this.attempts.get(emailAddress) ?? [];
        if (recent.length >= SIGN_IN_ATTEMPT_LIMIT) return false;
        this.attempts.set(emailAddress, [...recent, now.getTime()]);
        return true;
    }

    override forget(emailAddress: string): void {
        this.attempts.delete(emailAddress);
    }

    private forgetAttemptsBefore(windowStart: number): void {
        for (const [emailAddress, times] of this.attempts) {
            const recent = times.filter((time) => time > windowStart);
            if (recent.length === 0) this.attempts.delete(emailAddress);
            else this.attempts.set(emailAddress, recent);
        }
    }
}
