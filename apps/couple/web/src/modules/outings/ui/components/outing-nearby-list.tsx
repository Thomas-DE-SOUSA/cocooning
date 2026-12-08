'use client';

import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingsAroundMePresentation } from '../../view-models/outings-map.view-model';
import { OutingCardItem } from './outing-card-item';

const SECTION_TITLE = 'mx-1 text-[13px] text-muted-foreground';

// R16: the dates from the nearest with their distance, then those without a position under « Sans adresse précise ».
export function OutingNearbyList({
    aroundMe,
}: {
    readonly aroundMe: OutingsAroundMePresentation;
}) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const nearbyId = useId();
    const elsewhereId = useId();
    return (
        <>
            {aroundMe.nearby.length === 0 ? null : (
                <section
                    aria-labelledby={nearbyId}
                    className="flex flex-col gap-2.5"
                >
                    <h2
                        id={nearbyId}
                        className={SECTION_TITLE}
                    >
                        {t('aroundMe.nearby')}
                    </h2>
                    <ul className="flex flex-col gap-2.5">
                        {aroundMe.nearby.map(({ card, ...nearby }) => (
                            <OutingCardItem
                                key={card.outingId}
                                card={card}
                                nearby={nearby}
                            />
                        ))}
                    </ul>
                </section>
            )}
            {aroundMe.withoutPosition.length === 0 ? null : (
                <section
                    aria-labelledby={elsewhereId}
                    className="flex flex-col gap-2.5"
                >
                    <h2
                        id={elsewhereId}
                        className={SECTION_TITLE}
                    >
                        {t('aroundMe.withoutPosition')}
                    </h2>
                    <ul className="flex flex-col gap-2.5">
                        {aroundMe.withoutPosition.map((card) => (
                            <OutingCardItem
                                key={card.outingId}
                                card={card}
                                nearby={null}
                            />
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}
