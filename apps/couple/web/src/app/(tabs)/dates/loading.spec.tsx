import { render } from '@testing-library/react';
import OutingsLoading from './loading';

describe('Feature: the Dates tab while it loads', () => {
    it('shows skeletons in the shape of the page, hidden from screen readers', () => {
        const { container } = render(<OutingsLoading />);

        const skeletons = container.querySelectorAll('[data-slot="skeleton"]');
        expect(skeletons).toHaveLength(6);
        for (const skeleton of skeletons) {
            expect(skeleton.getAttribute('aria-hidden')).toBe('true');
        }
    });
});
