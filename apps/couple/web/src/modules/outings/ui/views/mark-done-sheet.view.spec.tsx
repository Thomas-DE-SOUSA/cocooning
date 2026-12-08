import { Drawer } from '@cocooning/design-system';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { WithI18n } from '@/testing/with-i18n';
import { useMarkDoneForm } from '../../hooks/use-mark-done-form';
import { useMemoryVisibility } from '../../hooks/use-memory-visibility';
import { MarkDoneSheetView } from './mark-done-sheet.view';

const PRIVATE_HINT = /ton âme sœur ne le voit pas/;
const SHARED_HINT = /Il devient commun/;

function SheetHarness({ isPrivate }: { readonly isPrivate: boolean }) {
    const form = useMarkDoneForm('2026-12-08');
    const visibility = useMemoryVisibility(isPrivate);
    const inputRef = useRef<HTMLInputElement>(null);
    return (
        <Drawer open>
            <MarkDoneSheetView
                form={form}
                photo={{
                    choice: { kind: 'NONE' },
                    inputRef,
                    onPick: () => undefined,
                    onFile: () => undefined,
                    onRemove: () => undefined,
                }}
                visibility={visibility.choice}
                isSaving={false}
                onCancel={() => undefined}
                onSubmit={() => undefined}
            />
        </Drawer>
    );
}

function renderSheet(isPrivate: boolean) {
    render(
        <WithI18n>
            <SheetHarness isPrivate={isPrivate} />
        </WithI18n>,
    );
    return userEvent.setup();
}

describe("Feature: who sees the memory of « On l'a fait » (R13)", () => {
    it('keeps the memory of one of my dates for me by default', () => {
        renderSheet(true);

        expect(
            screen.getByRole('radiogroup', { name: 'Ce souvenir est' }),
        ).toBeTruthy();
        expect(
            screen
                .getByRole('radio', { name: 'Rien que pour moi' })
                .getAttribute('aria-checked'),
        ).toBe('true');
        expect(screen.getByText(PRIVATE_HINT)).toBeTruthy();
        expect(
            screen.getByRole('button', { name: 'Ranger dans les souvenirs' }),
        ).toBeTruthy();
    });

    it('says what my soulmate will see when I choose ours', async () => {
        const user = renderSheet(true);

        await user.click(screen.getByRole('radio', { name: 'Pour nous deux' }));

        expect(
            screen
                .getByRole('radio', { name: 'Pour nous deux' })
                .getAttribute('aria-checked'),
        ).toBe('true');
        expect(screen.getByText(SHARED_HINT)).toBeTruthy();
        expect(screen.queryByText(PRIVATE_HINT)).toBeNull();
    });

    it('asks nothing on a shared date, which stays ours', () => {
        renderSheet(false);

        expect(screen.queryByRole('radiogroup')).toBeNull();
        expect(screen.queryByText(SHARED_HINT)).toBeNull();
    });
});
