import { cn } from '@cocooning/design-system';
import type { WishTint } from '../../view-models/wish-card.view-model';
import { TINT_DOT } from './wish-tint-classes';

type Props = {
    readonly name: string;
    readonly tint: WishTint;
};

// R6: the label of a wish, a dot of its colour before its name.
export function WishLabelChip({ name, tint }: Props) {
    return (
        <span className="inline-flex min-w-0 flex-none items-center gap-1.5 rounded-full border border-border bg-background px-2 py-0.5 text-xs font-semibold text-muted-foreground">
            <span
                aria-hidden
                className={cn('size-2 flex-none rounded-full', TINT_DOT[tint])}
            />
            <span className="truncate">{name}</span>
        </span>
    );
}
