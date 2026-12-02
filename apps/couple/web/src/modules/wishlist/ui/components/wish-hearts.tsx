import { cn } from '@cocooning/design-system';
import { Heart } from 'lucide-react';

type Props = {
    readonly count: number;
    // The level name read instead of the hearts; null when a text next to them already says it.
    readonly label: string | null;
    readonly className?: string;
};

const LEVELS = [1, 2, 3] as const;

// R4: three hearts, filled up to the desire level; the level name is read instead of the hearts.
export function WishHearts({ count, label, className }: Props) {
    return (
        <span
            {...(label === null
                ? { 'aria-hidden': true }
                : { 'role': 'img', 'aria-label': label })}
            className={cn('inline-flex gap-0.5', className)}
        >
            {LEVELS.map((level) => (
                <Heart
                    key={level}
                    aria-hidden
                    strokeWidth={2.2}
                    className={cn(
                        'size-3.5',
                        level <= count ? 'fill-current' : 'fill-none',
                    )}
                />
            ))}
        </span>
    );
}
