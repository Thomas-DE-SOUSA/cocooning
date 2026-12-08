'use client';

import type { OutingFilterChoice } from '@cocooning/couple-client-business-logic/outings';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingCard } from '../../view-models/outing-card.view-model';
import type { OutingsAroundMePresentation } from '../../view-models/outings-map.view-model';
import type { PlannedOutingsView } from '../../view-models/outings-screen.view-model';
import { OutingCardItem } from '../components/outing-card-item';
import { OutingFilterBar } from '../components/outing-filter-bar';
import { OutingNearbyList } from '../components/outing-nearby-list';

type Props = {
    readonly view: PlannedOutingsView;
    readonly labels: readonly OutingLabelResponse[];
    readonly chips: readonly OutingFilterChoice[];
    readonly cards: readonly OutingCard[];
    // R16: the cards sorted around me once the phone gave its position, null otherwise.
    readonly aroundMe: OutingsAroundMePresentation | null;
    readonly onOpenFilters: () => void;
    readonly onRemoveChip: (choice: OutingFilterChoice) => void;
    readonly onStopAroundMe: () => void;
};

// R1, R11, R16: « Nos dates » or « Mes dates » under their filters, in their order or around me; a short sentence when
// none is left.
export function OutingsListView(props: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <>
            <OutingFilterBar
                chips={props.chips}
                labels={props.labels}
                onOpenFilters={props.onOpenFilters}
                onRemove={props.onRemoveChip}
                isAroundMe={props.aroundMe !== null}
                onStopAroundMe={props.onStopAroundMe}
            />
            {props.cards.length === 0 ? (
                <p className="mx-1 text-muted-foreground">
                    {props.chips.length > 0
                        ? t('list.emptyFiltered')
                        : t(`list.empty.${props.view}`)}
                </p>
            ) : props.aroundMe === null ? (
                <ul
                    aria-label={t(`views.${props.view}`)}
                    className="flex flex-col gap-2.5"
                >
                    {props.cards.map((card) => (
                        <OutingCardItem
                            key={card.outingId}
                            card={card}
                            nearby={null}
                        />
                    ))}
                </ul>
            ) : (
                <OutingNearbyList aroundMe={props.aroundMe} />
            )}
        </>
    );
}
