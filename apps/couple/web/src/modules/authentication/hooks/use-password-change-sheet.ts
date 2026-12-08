import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { toast } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { PASSWORD_NAMESPACE } from '../data/authentication-i18n-namespaces';
import type { AuthenticationCommandGateway } from '../gateways/ports/authentication-command.gateway';
import { resolvePasswordChangeFailure } from '../presenters/password-change-failure.presenter';
import { PasswordChangeFailureEnum as Failure } from '../view-models/password-change.view-model';
import { usePasswordChange } from './use-password-change';
import { usePasswordChangeForm } from './use-password-change-form';

type Options = {
    readonly gateway: AuthenticationCommandGateway;
    readonly onClose: () => void;
};

// Composition hook of the « Mot de passe » sheet (R8): the form, the change, then a toast and the sheet closed, or the refusal shown.
export function usePasswordChangeSheet({ gateway, onClose }: Options) {
    const { t } = useTranslation(PASSWORD_NAMESPACE);
    const router = useRouter();
    const form = usePasswordChangeForm();
    const showFailure = (error: ApiError) => {
        const failure = resolvePasswordChangeFailure(error);
        const message = describeApiResultError(error, t);
        if (failure === Failure.CURRENT_PASSWORD) {
            form.setError(
                'currentPassword',
                { message },
                { shouldFocus: true },
            );
            return;
        }
        if (failure === Failure.NEW_PASSWORD) {
            form.setError('newPassword', { message }, { shouldFocus: true });
            return;
        }
        toast.error(t('toast.changeFailed'), { description: message });
        if (failure === Failure.SIGN_IN) {
            router.replace(WebRouterEnum.ACCOUNT_SIGN_IN);
        }
    };
    const { changePassword, isPending } = usePasswordChange({
        gateway,
        onPasswordChanged: () => {
            toast.success(t('toast.changed'));
            onClose();
        },
        onPasswordChangeFailed: showFailure,
    });
    return { form, isPending, submit: changePassword };
}
