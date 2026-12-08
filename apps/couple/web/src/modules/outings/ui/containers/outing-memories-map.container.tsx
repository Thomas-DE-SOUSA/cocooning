'use client';

import {
    aroundMePositionOf,
    AroundMeStatusEnum,
} from '@cocooning/couple-client-business-logic/outings';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import {
    aroundMeExplanationGateway,
    phonePositionGateway,
} from '../../gateways';
import { useAroundMe } from '../../hooks/use-around-me';
import { presentOutingsMap } from '../../presenters/outings-map.presenter';
import type { OutingMemoryCard } from '../../view-models/outing-memory-card.view-model';
import {
    OutingMapPinKindEnum,
    type OutingsMapStyles,
} from '../../view-models/outings-map.view-model';
import { AroundMeNotice } from '../components/around-me-notice';
import { LazyOutingsMap } from '../components/lazy-outings-map';
import { LocateButton } from '../components/locate-button';
import { OutingMemoryMapCardView } from '../views/outing-memory-map-card.view';
import { AroundMeDrawerContainer } from './around-me-drawer.container';

type Props = {
    readonly styles: OutingsMapStyles;
    readonly memories: readonly OutingMemoryCard[];
};

// R12, R15 to R17: where we have already been, one pin with a heart per memory; « Autour de moi » shows where I am.
export function OutingMemoriesMapContainer({ styles, memories }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const aroundMe = useAroundMe(
        phonePositionGateway,
        aroundMeExplanationGateway,
    );
    const presentation = useMemo(
        () => presentOutingsMap(memories, OutingMapPinKindEnum.MEMORY),
        [memories],
    );
    const selected = memories.find(({ outingId }) => outingId === selectedId);
    return (
        <>
            <AroundMeNotice status={aroundMe.state.status} />
            <div className="relative -mx-5 min-h-80 flex-1 overflow-hidden border-y border-border bg-muted">
                <LazyOutingsMap
                    styles={styles}
                    presentation={presentation}
                    position={aroundMePositionOf(aroundMe.state)}
                    label={t('map.memoriesLabel')}
                    myPositionLabel={t('map.me')}
                    onSelect={setSelectedId}
                />
                <LocateButton
                    label={t('aroundMe.chip')}
                    pendingLabel={t('map.locating')}
                    isPending={
                        aroundMe.state.status === AroundMeStatusEnum.ASKING
                    }
                    onClick={aroundMe.locate}
                />
                {selected === undefined ? null : (
                    <OutingMemoryMapCardView memory={selected} />
                )}
            </div>
            <AroundMeDrawerContainer aroundMe={aroundMe} />
        </>
    );
}
