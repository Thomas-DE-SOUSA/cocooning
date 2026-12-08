import type { ChangePasswordForm } from '@cocooning/couple-client-business-logic/authentication';

// Where a refused password change is shown (R8): under a field, on the sign-in screen, or in a toast.
export const PasswordChangeFailureEnum = {
    CURRENT_PASSWORD: 'CURRENT_PASSWORD',
    NEW_PASSWORD: 'NEW_PASSWORD',
    SIGN_IN: 'SIGN_IN',
    TOAST: 'TOAST',
} as const;

export type PasswordChangeFailure =
    (typeof PasswordChangeFailureEnum)[keyof typeof PasswordChangeFailureEnum];

export type PasswordChangeSheetViewModel = {
    readonly isPending: boolean;
    readonly onCancel: () => void;
    readonly onSubmit: (form: ChangePasswordForm) => void;
};
