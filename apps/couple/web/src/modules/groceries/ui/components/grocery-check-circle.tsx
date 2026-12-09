import { cn } from '@cocooning/design-system';
import { Check } from 'lucide-react';

type Props = { readonly missing: boolean };

// R2: an accent ring while the product is missing; a filled, muted circle with a check once we have it.
export function GroceryCheckCircle({ missing }: Props) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full',
                missing
                    ? 'border-2 border-primary'
                    : 'bg-muted-foreground/40 text-card',
            )}
        >
            {missing ? null : (
                <Check
                    className="size-4"
                    strokeWidth={3}
                />
            )}
        </span>
    );
}
