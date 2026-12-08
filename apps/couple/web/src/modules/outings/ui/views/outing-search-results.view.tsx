'use client';

import type { PlaceSuggestionResponse } from '@cocooning/couple-contract/outings';
import { Skeleton } from '@cocooning/design-system';
import { MapPin, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingCard } from '../../view-models/outing-card.view-model';
import type { PlannedOutingsView } from '../../view-models/outings-screen.view-model';
import {
    type PlaceSearchState,
    PlaceSearchStatusEnum,
} from '../../view-models/place-search.view-model';
import { OutingCardItem } from '../components/outing-card-item';

type Props = {
    readonly view: PlannedOutingsView;
    readonly found: readonly OutingCard[];
    readonly places: PlaceSearchState;
    readonly onChoosePlace: (place: PlaceSuggestionResponse) => void;
    readonly onFillByHand: () => void;
};

const SECTION_TITLE =
    'mx-1 mt-1 text-[13px] font-semibold text-muted-foreground';

const addressOf = ({ address, postcode, city }: PlaceSuggestionResponse) =>
    [address, [postcode, city].filter(Boolean).join(' ')]
        .filter(Boolean)
        .join(', ');

// R9: our dates first, then the places found on OpenStreetMap, then « Remplir à la main ».
export function OutingSearchResultsView(props: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const { places } = props;
    return (
        <>
            {props.found.length === 0 ? null : (
                <section className="flex flex-col gap-2.5">
                    <h2 className={SECTION_TITLE}>
                        {t(`search.found.${props.view}`)}
                    </h2>
                    <ul className="flex flex-col gap-2.5">
                        {props.found.map((card) => (
                            <OutingCardItem
                                key={card.outingId}
                                card={card}
                                nearby={null}
                            />
                        ))}
                    </ul>
                </section>
            )}
            {places.status === PlaceSearchStatusEnum.SEARCHING ? (
                <>
                    <span className="sr-only">{t('search.searching')}</span>
                    <Skeleton className="h-32 rounded-2xl" />
                </>
            ) : null}
            {places.status === PlaceSearchStatusEnum.FOUND &&
            places.places.length > 0 ? (
                <section className="flex flex-col gap-2.5">
                    <h2 className={SECTION_TITLE}>{t('search.places')}</h2>
                    <ul className="flex flex-col rounded-2xl border border-border bg-card">
                        {places.places.map((place) => (
                            <li
                                key={`${place.latitude},${place.longitude},${place.name}`}
                                className="border-border not-first:border-t"
                            >
                                <button
                                    type="button"
                                    aria-label={t('search.addPlace', {
                                        name: place.name,
                                    })}
                                    onClick={() => props.onChoosePlace(place)}
                                    className="flex min-h-14 w-full items-center gap-3 px-3.5 py-3 text-left focus-visible:outline-2 focus-visible:outline-ring"
                                >
                                    <MapPin
                                        aria-hidden
                                        className="size-5 flex-none text-primary"
                                    />
                                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                        <span className="truncate text-[15px] font-semibold">
                                            {place.name}
                                        </span>
                                        <span className="truncate text-[13px] text-muted-foreground">
                                            {addressOf(place)}
                                        </span>
                                    </span>
                                    <Plus
                                        aria-hidden
                                        className="size-4.5 flex-none text-muted-foreground"
                                    />
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}
            <button
                type="button"
                onClick={props.onFillByHand}
                className="flex h-12 items-center justify-center rounded-[14px] border border-input text-[15px] font-semibold text-primary focus-visible:outline-2 focus-visible:outline-ring"
            >
                {t('search.byHand')}
            </button>
        </>
    );
}
