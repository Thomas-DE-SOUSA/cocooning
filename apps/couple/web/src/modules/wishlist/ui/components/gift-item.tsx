'use client';

import { cn } from '@cocooning/design-system';
import { Lock } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { GiftLine } from '../../view-models/gift-row.view-model';
import { WishHearts } from './wish-hearts';
import { WishPhoto } from './wish-photo';

type Props = {
    readonly gift: GiftLine;
    // The level read instead of the hearts, named for a wish or for an idea (R4, R14).
    readonly levelLabel: string;
    // The « Acheté » box, absent on a gift set aside by its author (R10).
    readonly purchaseBox: ReactNode;
};

// R8, R10, R15: a wish of the other that I claimed, or one of my planned ideas; a wish set aside stays greyed with « ne
// l'achète pas ».
export function GiftItem({ gift, levelLabel, purchaseBox }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const isMuted = gift.isSetAside || gift.purchased;
    return (
        <li
            className={cn(
                'flex flex-col gap-2.5 rounded-2xl bg-card p-2.5',
                gift.isSetAside
                    ? 'border border-dashed border-input'
                    : 'border border-border',
            )}
        >
            <div className="flex gap-3">
                <WishPhoto
                    photoSrc={gift.photoSrc}
                    tint={gift.tint}
                    isSetAside={gift.isSetAside}
                    className="size-18 flex-none rounded-xl"
                    iconClassName="size-8"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Link
                        href={gift.href}
                        className={cn(
                            'font-semibold focus-visible:outline-2 focus-visible:outline-ring',
                            isMuted ? 'text-muted-foreground' : null,
                            gift.purchased ? 'line-through' : null,
                        )}
                    >
                        {gift.title}
                    </Link>
                    <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        {gift.price === null ? null : (
                            <span className="font-semibold">{gift.price}</span>
                        )}
                        <WishHearts
                            count={gift.hearts}
                            label={levelLabel}
                            className={
                                gift.isSetAside
                                    ? 'text-label-none'
                                    : 'text-primary'
                            }
                        />
                        {gift.size === null ? null : <span>{gift.size}</span>}
                    </span>
                    {gift.link === null ? null : (
                        <a
                            href={gift.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="self-start py-1 text-sm font-semibold text-primary"
                        >
                            {t('gifts.seeOnSite')}
                        </a>
                    )}
                </div>
                {purchaseBox}
            </div>
            {gift.isSetAside ? (
                <p className="flex items-center gap-1.5 rounded-xl bg-background px-3 py-2.5 text-sm font-semibold">
                    <Lock
                        aria-hidden
                        className="size-3.5 flex-none"
                    />
                    {t('gifts.setAside')}
                </p>
            ) : null}
        </li>
    );
}
