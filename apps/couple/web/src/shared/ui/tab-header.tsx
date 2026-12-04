import { CoupleShortcut } from './couple-shortcut';

type Props = {
    readonly title: string;
    readonly coupleLabel: string;
};

// The title of a tab with the heart that opens "Nous" (decision 0065).
export function TabHeader({ title, coupleLabel }: Props) {
    return (
        <header className="flex items-center justify-between gap-3">
            <h1 className="text-3xl font-semibold">{title}</h1>
            <CoupleShortcut label={coupleLabel} />
        </header>
    );
}
