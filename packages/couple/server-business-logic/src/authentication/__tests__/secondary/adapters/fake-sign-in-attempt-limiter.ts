import { SignInAttemptLimiter } from '../../../domain/ports/sign-in-attempt-limiter';

// Refuses the addresses a spec blocks and records what it admitted and forgot; the window itself is tested on the API adapter.
export class FakeSignInAttemptLimiter extends SignInAttemptLimiter {
    private blocked: ReadonlySet<string> = new Set();
    private admissions: ReadonlyArray<string> = [];
    private forgets: ReadonlyArray<string> = [];

    get admittedEmailAddresses(): ReadonlyArray<string> {
        return this.admissions;
    }

    get forgottenEmailAddresses(): ReadonlyArray<string> {
        return this.forgets;
    }

    block(emailAddress: string): void {
        this.blocked = new Set([...this.blocked, emailAddress]);
    }

    override admit(emailAddress: string): boolean {
        if (this.blocked.has(emailAddress)) return false;
        this.admissions = [...this.admissions, emailAddress];
        return true;
    }

    override forget(emailAddress: string): void {
        this.forgets = [...this.forgets, emailAddress];
    }
}
