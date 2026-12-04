import type { ReactNode } from 'react';
import { WishHearts } from './wish-hearts';

type Props = {
    readonly title: string;
    readonly price: string | null;
    readonly hearts: number;
    readonly levelLabel: string;
    // What sits right of the price: the label of a wish, nothing on an idea.
    readonly aside: ReactNode;
};

// R2, R4, R14: the title of a wish or an idea, its price, and its hearts with the name of the level.
export function CardHeading({
    title,
    price,
    hearts,
    levelLabel,
    aside,
}: Props) {
    return (
        <div className="flex flex-col gap-1.5 px-1">
            <h1 className="text-3xl font-semibold">{title}</h1>
            <div className="flex items-center justify-between gap-2">
                <span className="text-xl font-bold">{price}</span>
                {aside}
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                <WishHearts
                    count={hearts}
                    label={levelLabel}
                    className="[&_svg]:size-4"
                />
                <span aria-hidden>{levelLabel}</span>
            </span>
        </div>
    );
}
