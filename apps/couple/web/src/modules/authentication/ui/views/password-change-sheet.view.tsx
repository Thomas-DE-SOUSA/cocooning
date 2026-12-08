'use client';

import type { ChangePasswordForm } from '@cocooning/couple-client-business-logic/authentication';
import {
    Button,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
    Spinner,
} from '@cocooning/design-system';
import type { UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { PASSWORD_NAMESPACE } from '../../data/authentication-i18n-namespaces';
import type { PasswordChangeSheetViewModel } from '../../view-models/password-change.view-model';
import { PasswordField } from '../components/password-field';

type Props = {
    readonly form: UseFormReturn<ChangePasswordForm>;
    readonly viewModel: PasswordChangeSheetViewModel;
};

// R8: the current password, the new one twice, then the change; the fields scroll above the button, out of the keyboard.
export function PasswordChangeSheetView({
    form,
    viewModel: { isPending, onCancel, onSubmit },
}: Props) {
    const { t } = useTranslation(PASSWORD_NAMESPACE);
    const { errors } = form.formState;
    return (
        <DrawerContent>
            <DrawerHeader className="grid grid-cols-[1fr_auto_1fr]">
                <Button
                    variant="ghost"
                    className="justify-self-start px-3 text-primary"
                    onClick={onCancel}
                >
                    {t('sheet.cancel')}
                </Button>
                <DrawerTitle className="text-xl">
                    {t('sheet.title')}
                </DrawerTitle>
            </DrawerHeader>
            <DrawerDescription className="sr-only">
                {t('sheet.description')}
            </DrawerDescription>
            <form
                method="post"
                noValidate
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex min-h-0 flex-1 flex-col"
            >
                <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 pt-1 pb-4">
                    <PasswordField
                        id="current-password"
                        label={t('form.currentPassword.label')}
                        autoComplete="current-password"
                        error={errors.currentPassword?.message ?? null}
                        {...form.register('currentPassword')}
                    />
                    <PasswordField
                        id="new-password"
                        label={t('form.newPassword.label')}
                        autoComplete="new-password"
                        error={errors.newPassword?.message ?? null}
                        {...form.register('newPassword')}
                    />
                    <PasswordField
                        id="new-password-confirmation"
                        label={t('form.newPasswordConfirmation.label')}
                        autoComplete="new-password"
                        error={errors.newPasswordConfirmation?.message ?? null}
                        {...form.register('newPasswordConfirmation')}
                    />
                    <p className="text-sm text-muted-foreground">
                        {t('sheet.hint')}
                    </p>
                </div>
                <div className="shrink-0 border-t border-border bg-card px-4 pt-3 pb-3">
                    <Button
                        type="submit"
                        className="h-14 w-full rounded-xl text-[17px] font-bold"
                        disabled={isPending}
                        aria-busy={isPending}
                    >
                        {isPending ? (
                            <Spinner aria-label={t('submit.pending')} />
                        ) : (
                            t('submit.label')
                        )}
                    </Button>
                </div>
            </form>
        </DrawerContent>
    );
}
