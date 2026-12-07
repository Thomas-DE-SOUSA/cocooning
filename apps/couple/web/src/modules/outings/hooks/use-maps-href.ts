import { useSyncExternalStore } from 'react';
import { presentMapsHref } from '../presenters/maps-link.presenter';

const NO_SUBSCRIPTION = () => () => undefined;
const browserUserAgent = () => navigator.userAgent;
const SERVER_USER_AGENT = '';

// « Y aller »: the maps of the phone, read from its user agent once in the browser (the server renders Google Maps).
export function useMapsHref(address: string | null): string | null {
    const userAgent = useSyncExternalStore(
        NO_SUBSCRIPTION,
        browserUserAgent,
        () => SERVER_USER_AGENT,
    );
    return address === null ? null : presentMapsHref(address, userAgent);
}
