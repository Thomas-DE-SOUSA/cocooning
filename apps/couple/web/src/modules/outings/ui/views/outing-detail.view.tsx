'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingDetail } from '../../view-models/outing-page.view-model';
import { areaWords } from '../components/area-words';
import { LabelDot } from '../components/label-dot';
import { LabelTile } from '../components/label-tile';
import { OutingAddressCard } from '../components/outing-address-card';
import { OutingMemoryList } from '../components/outing-memory-list';

type Props = {
    readonly outing: OutingDetail;
    // null without an address.
    readonly mapsHref: string | null;
    // « On l'a fait » or « On y retourne », « Modifier », « Supprimer » (R12, R14).
    readonly actions: ReactNode;
};

const SEPARATOR = ' · ';

// A date (R3 to R14): its photo, its label, cuisine and price, who added it, its address and « Y aller », its note, its
// link, its memories, then what we may do with it.
export function OutingDetailView({ outing, mapsHref, actions }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const { card } = outing;
    const kind = [card.label?.name ?? null, card.cuisine, card.price]
        .filter((part): part is string => part !== null)
        .join(SEPARATOR);
    const author = card.isShared
        ? t(card.isOwner ? 'detail.addedByMe' : 'detail.addedByPartner')
        : null;
    const list = t(`views.${card.isShared ? 'OURS' : 'MINE'}`);
    return (
        <>
            <LabelTile
                label={card.label}
                photoSrc={card.photoSrc}
                photoAlt={t('detail.photo')}
                sizes="100vw"
                className="-mx-5 h-55"
                iconClassName="size-12"
            >
                <Link
                    href={outing.backHref}
                    aria-label={t('detail.back')}
                    className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] left-3.5 inline-flex size-11 items-center justify-center rounded-full bg-card text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                    <ChevronLeft
                        aria-hidden
                        className="size-5.5"
                    />
                </Link>
            </LabelTile>
            <div className="flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground">
                    <LabelDot label={card.label} />
                    {kind}
                </span>
                <h1 className="text-3xl font-semibold break-words">
                    {card.name}
                </h1>
                <span className="text-[13px] text-muted-foreground">
                    {[author, list]
                        .filter((part): part is string => part !== null)
                        .join(SEPARATOR)}
                </span>
            </div>
            {card.address === null || mapsHref === null ? null : (
                <OutingAddressCard
                    address={card.address}
                    area={areaWords(t, card.areaText)}
                    goLabel={t('detail.go')}
                    mapsHref={mapsHref}
                />
            )}
            {outing.note === null ? null : (
                <p className="text-[15px] leading-normal whitespace-pre-line">
                    {outing.note}
                </p>
            )}
            {outing.link === null ? null : (
                <a
                    href={outing.link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="self-start py-2 text-sm font-semibold text-primary"
                >
                    {outing.link.domain}
                </a>
            )}
            {outing.isDone ? (
                <p className="text-sm text-muted-foreground">
                    {t('detail.doneHint')}
                </p>
            ) : null}
            <OutingMemoryList memories={outing.memories} />
            <div className="mt-auto pt-2">{actions}</div>
        </>
    );
}
