import { cn } from '@cocooning/design-system';
import { Heart } from 'lucide-react';

type Props = {
    readonly count: number;
    readonly label: string;
    readonly className?: string;
};

const LEVELS = [1, 2, 3] as const;

// R4: three hearts, filled up to the desire level; the level name is read instead of the hearts.
export function WishHearts({ count, label, className }: Props) {
    return (
        <span
            role="img"
            aria-label={label}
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
