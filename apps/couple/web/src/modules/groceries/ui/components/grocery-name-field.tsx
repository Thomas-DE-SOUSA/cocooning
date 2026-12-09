'use client';

import { Field, FieldError, Input, Label } from '@cocooning/design-system';
import type { UseFormRegisterReturn } from 'react-hook-form';

type Props = {
    readonly id: string;
    readonly label: string;
    readonly error: string | null;
    readonly field: UseFormRegisterReturn;
};

// The name of a product or of an aisle, its message under it (decision 0031).
export function GroceryNameField({ id, label, error, field }: Props) {
    const errorId = `${id}-error`;
    return (
        <Field>
            <Label htmlFor={id}>{label}</Label>
            <Input
                id={id}
                autoComplete="off"
                enterKeyHint="done"
                aria-invalid={error !== null}
                aria-describedby={errorId}
                {...field}
            />
            <FieldError id={errorId}>{error}</FieldError>
        </Field>
    );
}
