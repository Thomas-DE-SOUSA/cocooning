'use client';

import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { Drawer } from '@cocooning/design-system';
import { useState } from 'react';
import type { useOutingFilters } from '../../hooks/use-outing-filters';
import { OutingFiltersSheetView } from '../views/outing-filters-sheet.view';

type Props = {
    readonly isOpen: boolean;
    readonly opening: number;
    readonly labels: readonly OutingLabelResponse[];
    readonly filters: ReturnType<typeof useOutingFilters>;
    readonly onClose: () => void;
    readonly onManageLabels: () => void;
};

// R11: the Filtres sheet; « Autres… » shows the districts that have fewer dates.
export function OutingFiltersDrawerContainer({
    isOpen,
    opening,
    filters,
    ...props
}: Props) {
    const [shownAt, setShownAt] = useState<number | null>(null);
    return (
        <Drawer
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) props.onClose();
            }}
        >
            <OutingFiltersSheetView
                groups={filters.groups}
                labels={props.labels}
                shownCount={filters.cards.length}
                areOtherDistrictsShown={shownAt === opening}
                onToggle={filters.toggle}
                onShowOtherDistricts={() => setShownAt(opening)}
                onClear={filters.clear}
                onManageLabels={props.onManageLabels}
                onClose={props.onClose}
            />
        </Drawer>
    );
}
