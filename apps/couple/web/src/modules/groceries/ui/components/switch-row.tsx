'use client';

import { Label, Switch } from '@cocooning/design-system';

type Props = {
    readonly id: string;
    readonly label: string;
    readonly hint: string;
    readonly checked: boolean;
    readonly onCheckedChange: (checked: boolean) => void;
};

// A row with its label, a sub-text under it and a switch on the right: « Il manque chez nous » (R6).
export function SwitchRow({
    id,
    label,
    hint,
    checked,
    onCheckedChange,
}: Props) {
    const hintId = `${id}-hint`;
    return (
        <div className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
            <div className="flex flex-col gap-0.5">
                <Label
                    htmlFor={id}
                    className="text-base font-semibold"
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
            />
        </div>
    );
}
