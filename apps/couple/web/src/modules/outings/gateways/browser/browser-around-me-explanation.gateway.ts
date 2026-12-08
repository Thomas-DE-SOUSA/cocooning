import {
    AROUND_ME_EXPLAINED_STORAGE_KEY,
    AROUND_ME_EXPLAINED_VALUE,
} from '../../data/around-me-settings';
import { AroundMeExplanationGateway } from '../ports/around-me-explanation.gateway';

// R17: only a flag in localStorage. A private window or blocked storage throws: the explanation then shows again.
export class BrowserAroundMeExplanationGateway extends AroundMeExplanationGateway {
    override wasExplained(): boolean {
        try {
            return (
                localStorage.getItem(AROUND_ME_EXPLAINED_STORAGE_KEY) ===
                AROUND_ME_EXPLAINED_VALUE
            );
        } catch {
            // Storage refused by the browser: explaining once more is harmless.
            return false;
        }
    }

    override rememberExplained(): void {
        try {
            localStorage.setItem(
                AROUND_ME_EXPLAINED_STORAGE_KEY,
                AROUND_ME_EXPLAINED_VALUE,
            );
        } catch {
            // Storage refused by the browser: the explanation shows again next time, nothing else depends on it.
        }
    }
}
