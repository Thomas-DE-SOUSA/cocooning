'use client';

import { aroundMePositionOf } from '@cocooning/couple-client-business-logic/outings';
import { AroundMeStatusEnum } from '@cocooning/couple-client-business-logic/outings';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { useAroundMe } from '../../hooks/use-around-me';
import { presentDistanceFromMe } from '../../presenters/outing-distance.presenter';
import { presentOutingsMap } from '../../presenters/outings-map.presenter';
import type { OutingCard } from '../../view-models/outing-card.view-model';
import {
    OutingMapPinKindEnum,
    type OutingsMapStyles,
} from '../../view-models/outings-map.view-model';
import { LazyOutingsMap } from '../components/lazy-outings-map';
import { LocateButton } from '../components/locate-button';
import { OutingMapCardView } from '../views/outing-map-card.view';

type Props = {
    readonly styles: OutingsMapStyles;
    readonly cards: readonly OutingCard[];
    readonly aroundMe: ReturnType<typeof useAroundMe>;
};

// R15 to R17: the map of the dates of the view, edge to edge above the tab bar; « Autour de moi » at the top right,
// the card of the pin touched at the bottom.
export function OutingsMapContainer({ styles, cards, aroundMe }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const presentation = useMemo(
        () => presentOutingsMap(cards, OutingMapPinKindEnum.PLANNED),
        [cards],
    );
    const position = aroundMePositionOf(aroundMe.state);
    const selected = cards.find(({ outingId }) => outingId === selectedId);
    return (
        <div className="relative -mx-5 min-h-80 flex-1 overflow-hidden border-y border-border bg-muted">
            <LazyOutingsMap
                styles={styles}
                presentation={presentation}
                position={position}
                label={t('map.label')}
                myPositionLabel={t('map.me')}
                onSelect={setSelectedId}
            />
            <LocateButton
                label={t('aroundMe.chip')}
                pendingLabel={t('map.locating')}
                isPending={aroundMe.state.status === AroundMeStatusEnum.ASKING}
                onClick={aroundMe.locate}
            />
            {selected === undefined ? null : (
                <OutingMapCardView
                    card={selected}
                    distance={presentDistanceFromMe(selected, position)}
                />
            )}
        </div>
    );
}
