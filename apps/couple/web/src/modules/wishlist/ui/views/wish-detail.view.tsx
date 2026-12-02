'use client';

import { Check, Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishCommand } from '../../view-models/wish-command.view-model';
import {
    type WishDetail,
    WishRoleEnum,
} from '../../view-models/wish-page.view-model';
import { WishBackLink } from '../components/wish-back-link';
import { WishClaimActions } from '../components/wish-claim-actions';
import { WishHearts } from '../components/wish-hearts';
import { WishLabelChip } from '../components/wish-label-chip';
import { WishLinkCard } from '../components/wish-link-card';
import { WishPhoto } from '../components/wish-photo';
import { WishSpecs } from '../components/wish-specs';

type Props = {
    readonly wish: WishDetail;
    readonly pending: WishCommand | null;
    readonly isBusy: boolean;
    readonly onClaim: () => void;
    readonly onUnclaim: () => void;
    // The author's actions on the wish (R5): edit, set aside or restore, delete.
    readonly ownerActions: ReactNode;
};

const BADGE =
    'absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-foreground';

// R2, R4, R6, R7, R9: the whole wish, with what the reader may do on it.
export function WishDetailView({ wish, ...props }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const { card } = wish;
    const isOwner = wish.role === WishRoleEnum.OWNER;
    return (
        <>
            <WishBackLink
                href={wish.backHref}
                label={t(`views.${wish.backView}`)}
            />
            <WishPhoto
                photoSrc={card.photoSrc}
                tint={card.tint}
                isSetAside={card.isSetAside}
                className="h-57.5 rounded-[20px]"
                iconClassName="size-21"
            >
                {card.isSetAside ? (
                    <span className={`${BADGE} border border-input bg-card`}>
                        <Lock
                            aria-hidden
                            className="size-3.5"
                        />
                        {t('card.setAside')}
                    </span>
                ) : null}
                {wish.role === WishRoleEnum.CLAIMED_BY_ME ? (
                    <span
                        className={`${BADGE} border-2 border-label-sage bg-secondary`}
                    >
                        <Check
                            aria-hidden
                            className="size-3.5"
                        />
                        {t('card.claimedByMe')}
                    </span>
                ) : null}
            </WishPhoto>
            <div className="flex flex-col gap-1.5 px-1">
                <h1 className="text-3xl font-semibold">{card.title}</h1>
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xl font-bold">{card.price}</span>
                    {card.labelName === null ? null : (
                        <WishLabelChip
                            name={card.labelName}
                            tint={card.tint}
                        />
                    )}
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    <WishHearts
                        count={card.hearts}
                        label={t(`levels.${card.desireLevel}`)}
                        className="[&_svg]:size-4"
                    />
                    <span aria-hidden>{t(`levels.${card.desireLevel}`)}</span>
                </span>
            </div>
            {wish.specs === null ? null : <WishSpecs specs={wish.specs} />}
            {wish.note === null ? null : (
                <p className="rounded-2xl border border-border bg-card px-3.5 py-3 whitespace-pre-line">
                    {wish.note}
                </p>
            )}
            {wish.link === null ? null : (
                <WishLinkCard
                    href={wish.link.href}
                    domain={wish.link.domain}
                    label={t('detail.seeOnSite')}
                />
            )}
            <div className="mt-auto flex flex-col gap-2 pt-2">
                {isOwner ? (
                    props.ownerActions
                ) : (
                    <WishClaimActions
                        role={wish.role}
                        pending={props.pending}
                        isBusy={props.isBusy}
                        onClaim={props.onClaim}
                        onUnclaim={props.onUnclaim}
                    />
                )}
            </div>
        </>
    );
}
