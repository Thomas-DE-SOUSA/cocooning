'use client';

import { cn, Label, Switch } from '@cocooning/design-system';

type Props = {
    readonly id: string;
    readonly label: string;
    readonly hint: string;
    readonly checked: boolean;
    readonly className: string | null;
    readonly onCheckedChange: (checked: boolean) => void;
    readonly onBlur: () => void;
};

// A row of the phone settings with a sub-text under its label and a switch on the right.
export function SwitchRow({
    id,
    label,
    hint,
    checked,
    className,
    onCheckedChange,
    onBlur,
}: Props) {
    const hintId = `${id}-hint`;
    return (
        <div
            className={cn(
                'flex min-h-12 items-center justify-between gap-3 px-4 py-3',
                className,
            )}
        >
            <div className="flex flex-col gap-0.5">
                <Label
                    htmlFor={id}
                    className="text-base font-normal"
                >
                    {label}
                </Label>
                <p
                    id={hintId}
                    className="text-sm text-muted-foreground"
                >
                    {hint}
                </p>
            </div>
            <Switch
                id={id}
                aria-describedby={hintId}
                checked={checked}
                onCheckedChange={onCheckedChange}
                onBlur={onBlur}
            />
        </div>
    );
}
