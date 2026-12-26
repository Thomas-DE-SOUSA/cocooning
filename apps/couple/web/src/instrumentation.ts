import { serverEnv } from '@/env/server';
import { watchRequestTimings } from '@/shared/application/request-timing/watch-request-timings';

// Reading the environment at server start stops `next start` on a missing variable, instead of the first sign-in.
// Then one line per request on stdout (platform decision 0023), read later to find what feels slow.
export function register(): void {
    void serverEnv.API_URL;
    watchRequestTimings(
        (line) => {
            console.info(line);
        },
        () => Date.now(),
    );
}
