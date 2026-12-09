import 'server-only';
import { serverEnv } from '@/env/server';
import { getSessionToken } from '@/shared/application/session/get-session-token';
import { relayGroceryLive } from './grocery-live-relay.service';

// Called by the route handler of the live stream with the session cookie of the request; no timeout: it stays open.
export function loadGroceryLive(
    kindInput: unknown,
    signal: AbortSignal,
): Promise<Response> {
    return relayGroceryLive({
        kindInput,
        apiBaseUrl: serverEnv.API_URL,
        getSessionToken,
        signal,
        fetch,
    });
}
