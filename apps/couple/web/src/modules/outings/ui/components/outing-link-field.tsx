'use client';

import {
    Button,
    Field,
    FieldError,
    Input,
    Label,
    Spinner,
} from '@cocooning/design-system';
import type { UseFormRegisterReturn } from 'react-hook-form';

type Props = {
    readonly label: string;
    readonly fillLabel: string;
    readonly fillingLabel: string;
    readonly registration: UseFormRegisterReturn<'link'>;
    readonly error: string | null;
    readonly isFilling: boolean;
    readonly onFill: () => void;
};

const LINK_ID = 'outing-link';
const LINK_ERROR_ID = 'outing-link-error';

// R6: the page of the place, and « Remplir » that reads it.
export function OutingLinkField(props: Props) {
    return (
        <Field className="gap-1.5">
            <Label
                htmlFor={LINK_ID}
                className="text-sm font-bold"
            >
                {props.label}
            </Label>
            <div className="flex gap-2">
                <Input
                    id={LINK_ID}
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    autoCapitalize="none"
                    className="min-w-0 flex-1"
                    aria-invalid={props.error !== null}
                    aria-describedby={LINK_ERROR_ID}
                    {...props.registration}
                />
                <Button
                    variant="outline"
                    className="flex-none px-3.5 text-primary"
                    onClick={props.onFill}
                    disabled={props.isFilling}
                    aria-busy={props.isFilling}
                >
                    {props.isFilling ? (
                        <Spinner aria-label={props.fillingLabel} />
                    ) : (
                        props.fillLabel
                    )}
                </Button>
            </div>
            <FieldError id={LINK_ERROR_ID}>{props.error}</FieldError>
        </Field>
    );
}
