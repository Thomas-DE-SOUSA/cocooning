import { AroundMeExplanationGateway } from '../ports/around-me-explanation.gateway';

// A phone that never read the explanation, unless a scenario says otherwise.
export class FakeAroundMeExplanationGateway extends AroundMeExplanationGateway {
    private explained = false;

    givenExplained(): void {
        this.explained = true;
    }

    override wasExplained(): boolean {
        return this.explained;
    }

    override rememberExplained(): void {
        this.explained = true;
    }
}
