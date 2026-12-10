'use client';

import { Switch } from '@cocooning/design-system';

type Props = {
    readonly id: string;
    readonly emoji: string;
    readonly name: string;
    readonly hint: string;
    readonly enabled: boolean;
    readonly isPending: boolean;
    readonly onToggle: (enabled: boolean) => void;
};

// R18: the whole row is the label of its switch, so a tap anywhere on its 58 px toggles it.
export function NotificationPreferenceRow({
    id,
    emoji,
    name,
    hint,
    enabled,
    isPending,
    onToggle,
}: Props) {
    const hintId = `${id}-hint`;
    return (
        <label
            htmlFor={id}
            className="flex min-h-[58px] cursor-pointer items-center gap-3 px-4 py-2.5"
        >
            <span
                aria-hidden="true"
                className="w-[26px] shrink-0 text-center text-xl"
            >
                {emoji}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[15px] font-semibold">{name}</span>
                <span
                    id={hintId}
                    className="text-xs text-muted-foreground"
                >
                    {hint}
                </span>
            </span>
            <Switch
                id={id}
                aria-label={name}
                aria-describedby={hintId}
                aria-busy={isPending}
                checked={enabled}
                disabled={isPending}
                onCheckedChange={onToggle}
            />
        </label>
    );
}
