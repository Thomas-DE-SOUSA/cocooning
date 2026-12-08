import type { ChangePasswordForm } from '@cocooning/couple-client-business-logic/authentication';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { useCallback, useTransition } from 'react';
import type { AuthenticationCommandGateway } from '../gateways/ports/authentication-command.gateway';

type Options = {
    readonly gateway: AuthenticationCommandGateway;
    readonly onPasswordChanged: () => void;
    readonly onPasswordChangeFailed: (error: ApiError) => void;
};

export function usePasswordChange({
    gateway,
    onPasswordChanged,
    onPasswordChangeFailed,
}: Options) {
    const [isPending, startTransition] = useTransition();
    const changePassword = useCallback(
        (form: ChangePasswordForm) =>
            startTransition(async () => {
                const result = await gateway.changePassword(form);
                if (result.success) {
                    onPasswordChanged();
                    return;
                }
                onPasswordChangeFailed(result.error);
            }),
        [gateway, onPasswordChanged, onPasswordChangeFailed],
    );
    return { changePassword, isPending };
}
