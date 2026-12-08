import { OutingLocationOutcomeEnum } from './outing-location-outcome.enum';

describe('Feature: what the place search made of an address (decision 0071)', () => {
    it('answers located, not found, failed or not needed, each value equal to its key', () => {
        expect(OutingLocationOutcomeEnum).toEqual({
            LOCATED: 'LOCATED',
            NOT_FOUND: 'NOT_FOUND',
            FAILED: 'FAILED',
            NOT_NEEDED: 'NOT_NEEDED',
        });
    });
});
