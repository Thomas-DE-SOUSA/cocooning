// R7: counts an attempt as it arrives, so attempts sent together cannot all pass before the first refusal.
export abstract class SignInAttemptLimiter {
    abstract admit(emailAddress: string, now: Date): boolean;
    abstract forget(emailAddress: string): void;
}
