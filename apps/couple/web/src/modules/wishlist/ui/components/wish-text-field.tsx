'use client';

import { Field, FieldError, Input, Label } from '@cocooning/design-system';
import type { ComponentProps } from 'react';

type Props = ComponentProps<typeof Input> & {
    readonly id: string;
    readonly label: string;
    readonly error: string | null;
};

// A field of the wish sheet: its label, its input in text-base (no zoom on iPhone) and its error under it.
export function WishTextField({ id, label, error, ...input }: Props) {
    const errorId = `${id}-error`;
    return (
        <Field className="min-w-0 gap-1.5">
            <Label
                htmlFor={id}
                className="text-sm font-semibold text-muted-foreground"
            >
                {label}
            </Label>
            <Input
                id={id}
                autoComplete="off"
                aria-invalid={error !== null}
                aria-describedby={errorId}
                {...input}
            />
            <FieldError id={errorId}>{error}</FieldError>
        </Field>
    );
}
