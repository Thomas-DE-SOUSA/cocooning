'use client';

import type { OutingFilterChoice } from '@cocooning/couple-client-business-logic/outings';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { Button, DrawerContent } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type {
    OutingFilterGroups,
    OutingFilterOption,
} from '../../view-models/outing-filter-sheet.view-model';
import { FilterGroup } from '../components/filter-group';
import { filterChoiceWords } from '../components/filter-choice-words';
import { SheetHeader } from '../components/sheet-header';

type Props = {
    readonly groups: OutingFilterGroups;
    readonly labels: readonly OutingLabelResponse[];
    readonly shownCount: number;
    readonly areOtherDistrictsShown: boolean;
    readonly onToggle: (choice: OutingFilterChoice) => void;
    readonly onShowOtherDistricts: () => void;
    readonly onClear: () => void;
    readonly onManageLabels: () => void;
    readonly onClose: () => void;
};

const TEXT_OPTION =
    'inline-flex h-9 items-center rounded-[10px] border border-dashed border-input px-3 text-sm font-semibold text-primary focus-visible:outline-2 focus-visible:outline-ring';

// R4, R5, R10, R11: Étiquette with its count, Prix, Où (the districts with the most dates, « Autres… », then Autour de
// Paris, France, Monde) and Cuisine; « Voir N dates » closes the sheet on the list filtered.
export function OutingFiltersSheetView({ groups, ...props }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const words = (options: readonly OutingFilterOption[]) =>
        options.map((option) => ({
            ...option,
            words: filterChoiceWords(t, option.choice, props.labels),
        }));
    const districts = props.areOtherDistrictsShown
        ? [...groups.topDistricts, ...groups.otherDistricts]
        : groups.topDistricts;
    const hasOtherDistricts =
        !props.areOtherDistrictsShown && groups.otherDistricts.length > 0;
    return (
        <DrawerContent>
            <SheetHeader
                title={t('filters.title')}
                description={t('filters.description')}
                cancelLabel={t('filters.clear')}
                onCancel={props.onClear}
            />
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-1 pb-4">
                <FilterGroup
                    title={t('filters.label')}
                    options={groups.labels.map((option) => ({
                        ...option,
                        words: t('filters.labelOption', option),
                    }))}
                    onToggle={props.onToggle}
                    trailing={
                        <button
                            type="button"
                            className={TEXT_OPTION}
                            onClick={props.onManageLabels}
                        >
                            {t('filters.manageLabels')}
                        </button>
                    }
                />
                <FilterGroup
                    title={t('filters.price')}
                    options={words(groups.priceRanges)}
                    onToggle={props.onToggle}
                />
                <FilterGroup
                    title={t('filters.area')}
                    options={words(districts)}
                    lastOptions={words(groups.widerAreas)}
                    onToggle={props.onToggle}
                    trailing={
                        hasOtherDistricts ? (
                            <button
                                type="button"
                                className={TEXT_OPTION}
                                onClick={props.onShowOtherDistricts}
                            >
                                {t('filters.otherDistricts')}
                            </button>
                        ) : null
                    }
                />
                {groups.cuisines.length === 0 ? null : (
                    <FilterGroup
                        title={t('filters.cuisine')}
                        options={words(groups.cuisines)}
                        onToggle={props.onToggle}
                    />
                )}
            </div>
            <div className="shrink-0 border-t border-border bg-card px-4 pt-3 pb-3">
                <Button
                    className="h-14 w-full rounded-xl text-[17px] font-bold"
                    onClick={props.onClose}
                >
                    {t('filters.show', { count: props.shownCount })}
                </Button>
            </div>
        </DrawerContent>
    );
}
