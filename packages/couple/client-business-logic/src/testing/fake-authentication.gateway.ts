import type {
    ChangePasswordRequest,
    ChangePasswordResponse,
    SignInRequest,
    SignInResponse,
} from '@cocooning/couple-contract/authentication';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../shared/api-error';
import { AuthenticationGateway } from '../authentication/domain/ports/authentication.gateway';

export type AuthenticationGatewayCall =
    | { readonly operation: 'signIn'; readonly request: SignInRequest }
    | { readonly operation: 'signOut' }
    | {
          readonly operation: 'changePassword';
          readonly request: ChangePasswordRequest;
      };

export const A_SESSION: SignInResponse = {
    userId: '01936b2e-7c4a-7000-8000-0000000000a1',
    sessionToken: 'session-token-1',
    sessionExpiresAt: '2027-02-21T08:00:00.000Z',
};

const answer = <T>(value: T, refusal: ApiError | null) =>
    Promise.resolve(refusal === null ? ok(value) : fail(refusal));

export class FakeAuthenticationGateway extends AuthenticationGateway {
    readonly calls: AuthenticationGatewayCall[] = [];
    private session: SignInResponse = A_SESSION;
    private refusal: ApiError | null = null;
    private signOutRefusal: ApiError | null = null;
    private passwordChangeRefusal: ApiError | null = null;

    givenSignOutRefusal(error: ApiError): void {
        this.signOutRefusal = error;
    }

    givenPasswordChangeRefusal(error: ApiError): void {
        this.passwordChangeRefusal = error;
    }

    givenSession(session: SignInResponse): void {
        this.session = session;
    }

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override signIn(
        request: SignInRequest,
    ): Promise<Result<SignInResponse, ApiError>> {
        this.calls.push({ operation: 'signIn', request });
        return answer(this.session, this.refusal);
    }

    override signOut(): Promise<Result<null, ApiError>> {
        this.calls.push({ operation: 'signOut' });
        return answer(null, this.signOutRefusal);
    }

    override changePassword(
        request: ChangePasswordRequest,
    ): Promise<Result<ChangePasswordResponse, ApiError>> {
        this.calls.push({ operation: 'changePassword', request });
        return answer(this.session, this.passwordChangeRefusal);
    }
}
