import {
    type ChangePasswordForm,
    createChangePasswordFormSchema,
} from '@cocooning/couple-client-business-logic/authentication';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { type UseFormReturn, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { PASSWORD_NAMESPACE } from '../data/authentication-i18n-namespaces';

const EMPTY_FORM: ChangePasswordForm = {
    currentPassword: '',
    newPassword: '',
    newPasswordConfirmation: '',
};

export function usePasswordChangeForm(): UseFormReturn<ChangePasswordForm> {
    const { t } = useTranslation(PASSWORD_NAMESPACE);
    const schema = useMemo(() => createChangePasswordFormSchema(t), [t]);
    return useForm<ChangePasswordForm>({
        resolver: zodResolver(schema),
        defaultValues: EMPTY_FORM,
        mode: 'onBlur',
        reValidateMode: 'onChange',
    });
}
