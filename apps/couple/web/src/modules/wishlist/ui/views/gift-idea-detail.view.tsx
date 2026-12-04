'use client';

import { Check, EyeOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { GiftIdeaDetail } from '../../view-models/gift-idea-page.view-model';
import { WishlistViewEnum } from '../../view-models/wishlist-screen.view-model';
import { CardExtras } from '../components/card-extras';
import { CardHeading } from '../components/card-heading';
import { WishBackLink } from '../components/wish-back-link';
import { WishPhoto } from '../components/wish-photo';

type Props = {
    readonly giftIdea: GiftIdeaDetail;
    // « Je vais l'offrir » or « Je ne vais plus l'offrir », « Modifier », « Supprimer » (R15, R16).
    readonly actions: ReactNode;
};

// R13 to R16: my whole idea, which the other never sees.
export function GiftIdeaDetailView({ giftIdea, actions }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const { card } = giftIdea;
    const levelLabel = t(`ideas.levels.${card.desireLevel}`);
    return (
        <>
            <WishBackLink
                href={giftIdea.backHref}
                label={t(`views.${WishlistViewEnum.IDEAS}`)}
            />
            <WishPhoto
                photoSrc={card.photoSrc}
                tint={card.tint}
                isSetAside={false}
                className="h-57.5 rounded-[20px]"
                iconClassName="size-21"
            >
                {card.planned ? (
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full border-2 border-label-sage bg-secondary px-2.5 py-1 text-xs font-bold text-foreground">
                        <Check
                            aria-hidden
                            className="size-3.5"
                        />
                        {t('ideas.planned')}
                    </span>
                ) : null}
            </WishPhoto>
            <CardHeading
                title={card.title}
                price={card.price}
                hearts={card.hearts}
                levelLabel={levelLabel}
                aside={null}
            />
            <CardExtras
                specs={giftIdea.specs}
                note={giftIdea.note}
                link={giftIdea.link}
                seeOnSiteLabel={t('detail.seeOnSite')}
            />
            <p className="mx-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <EyeOff
                    aria-hidden
                    className="size-3.5 flex-none"
                />
                {t('ideas.detail.secret')}
            </p>
            <div className="mt-auto flex flex-col gap-2 pt-2">{actions}</div>
        </>
    );
}
