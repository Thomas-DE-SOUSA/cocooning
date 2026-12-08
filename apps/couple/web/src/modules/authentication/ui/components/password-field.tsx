'use client';

import { Field, FieldError, Input, Label } from '@cocooning/design-system';
import type { ComponentProps } from 'react';

type Props = ComponentProps<typeof Input> & {
    readonly id: string;
    readonly label: string;
    readonly error: string | null;
};

// A password field of the « Mot de passe » sheet: its label, the hidden input and its error under it.
export function PasswordField({ id, label, error, ...input }: Props) {
    const errorId = `${id}-error`;
    return (
        <Field className="gap-1.5">
            <Label
                htmlFor={id}
                className="text-sm font-bold"
            >
                {label}
            </Label>
            <Input
                id={id}
                type="password"
                aria-invalid={error !== null}
                aria-describedby={errorId}
                {...input}
            />
            <FieldError id={errorId}>{error}</FieldError>
        </Field>
    );
}
