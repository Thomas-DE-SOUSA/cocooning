import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { cn } from '@cocooning/design-system';
import { NEUTRAL_DOT, TINT_DOT } from './label-tint-classes';

type Props = {
    readonly label: OutingLabelResponse | null;
    readonly className?: string;
};

// The colour of a label, a dot of 8 px; neutral when the label is gone.
export function LabelDot({ label, className }: Props) {
    return (
        <span
            aria-hidden
            className={cn(
                'inline-block size-2 flex-none rounded-full',
                label === null ? NEUTRAL_DOT : TINT_DOT[label.color],
                className,
            )}
        />
    );
}
