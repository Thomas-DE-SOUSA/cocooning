import { isPlaceSearchUnavailable } from '@cocooning/couple-client-business-logic/outings';
import { useEffect, useState } from 'react';
import { PLACE_SEARCH_DEBOUNCE_MS } from '../data/place-search-delay';
import type { PlaceSearchGateway } from '../gateways/ports/place-search.gateway';
import {
    type PlaceSearchState,
    PlaceSearchStatusEnum,
} from '../view-models/place-search.view-model';

type Searched = { readonly query: string; readonly state: PlaceSearchState };

const IDLE: PlaceSearchState = { status: PlaceSearchStatusEnum.IDLE };

// R9: the places are asked once the partner stops typing; an answer for an older search is dropped. Photon down
// (503) hides the places, and any other refusal too: « Remplir à la main » stays.
export function usePlaceSearch(
    gateway: PlaceSearchGateway,
    query: string,
): PlaceSearchState {
    const [searched, setSearched] = useState<Searched>({
        query: '',
        state: IDLE,
    });
    useEffect(() => {
        if (query.trim() === '') return;
        let isCurrent = true;
        const timer = setTimeout(async () => {
            const found = await gateway.search(query);
            if (!isCurrent) return;
            const state: PlaceSearchState = found.success
                ? {
                      status: PlaceSearchStatusEnum.FOUND,
                      places: found.value.items,
                  }
                : {
                      status: isPlaceSearchUnavailable(found.error)
                          ? PlaceSearchStatusEnum.UNAVAILABLE
                          : PlaceSearchStatusEnum.IDLE,
                  };
            setSearched({ query, state });
        }, PLACE_SEARCH_DEBOUNCE_MS);
        return () => {
            isCurrent = false;
            clearTimeout(timer);
        };
    }, [gateway, query]);
    if (query.trim() === '') return IDLE;
    if (searched.query !== query) {
        return { status: PlaceSearchStatusEnum.SEARCHING };
    }
    return searched.state;
}
