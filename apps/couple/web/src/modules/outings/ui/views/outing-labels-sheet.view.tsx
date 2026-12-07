'use client';

import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { DrawerContent } from '@cocooning/design-system';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import { LabelDot } from '../components/label-dot';
import { SheetHeader } from '../components/sheet-header';

type Props = {
    readonly labels: readonly OutingLabelResponse[];
    readonly useCounts: Readonly<Record<string, number>>;
    readonly onOpenLabel: (label: OutingLabelResponse) => void;
    readonly onClose: () => void;
};

// R7, R8: the labels of the couple with the dates I see carrying each; a touch opens one to rename, recolour or delete.
export function OutingLabelsSheetView({
    labels,
    useCounts,
    onOpenLabel,
    onClose,
}: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <DrawerContent>
            <SheetHeader
                title={t('labelsSheet.title')}
                description={t('labelsSheet.description')}
                cancelLabel={t('labelsSheet.close')}
                onCancel={onClose}
            />
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 pt-1 pb-6">
                <p className="text-sm text-muted-foreground">
                    {t('labelsSheet.hint')}
                </p>
                <ul className="-mx-2 flex flex-col">
                    {labels.map((label) => (
                        <li key={label.outingLabelId}>
                            <button
                                type="button"
                                aria-label={t('labelsSheet.edit', {
                                    name: label.name,
                                })}
                                onClick={() => onOpenLabel(label)}
                                className="flex min-h-12 w-full items-center gap-3 rounded-lg px-2 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                            >
                                <LabelDot
                                    label={label}
                                    className="size-3"
                                />
                                <span className="flex-1 break-words">
                                    {label.name}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                    {t('labelsSheet.count', {
                                        count:
                                            useCounts[label.outingLabelId] ?? 0,
                                    })}
                                </span>
                                <ChevronRight
                                    aria-hidden
                                    className="size-4 text-muted-foreground"
                                />
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </DrawerContent>
    );
}
