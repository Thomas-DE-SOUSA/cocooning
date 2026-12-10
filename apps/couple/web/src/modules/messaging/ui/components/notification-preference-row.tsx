'use client';

import { Switch } from '@cocooning/design-system';

type Props = {
    readonly id: string;
    readonly emoji: string;
    readonly name: string;
    readonly enabled: boolean;
    readonly isPending: boolean;
    readonly onToggle: (enabled: boolean) => void;
};

// R18: the whole row is the label of its switch, so a tap anywhere on its 48 px toggles it.
export function NotificationPreferenceRow({
    id,
    emoji,
    name,
    enabled,
    isPending,
    onToggle,
}: Props) {
    return (
        <label
            htmlFor={id}
            className="flex min-h-[48px] cursor-pointer items-center gap-3 px-4 py-2"
        >
            <span
                aria-hidden="true"
                className="w-[26px] shrink-0 text-center text-xl"
            >
                {emoji}
            </span>
            <span className="min-w-0 flex-1 text-[15px] font-semibold">
                {name}
            </span>
            <Switch
                id={id}
                aria-label={name}
                aria-busy={isPending}
                checked={enabled}
                disabled={isPending}
                onCheckedChange={onToggle}
            />
        </label>
    );
}
