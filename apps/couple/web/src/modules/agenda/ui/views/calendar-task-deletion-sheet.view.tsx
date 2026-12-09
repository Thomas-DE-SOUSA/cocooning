'use client';

import {
    Button,
    DrawerContent,
    DrawerDescription,
    DrawerTitle,
    Spinner,
} from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';

type Props = {
    readonly title: string;
    readonly isPrivate: boolean;
    readonly isPending: boolean;
    readonly isBusy: boolean;
    readonly onConfirm: () => void;
    readonly onKeep: () => void;
};

const FULL_WIDTH = 'h-12 w-full text-base';

// R19: held down in « À faire », a task asks once more before it goes, with its checked days; a shared one goes for both.
export function CalendarTaskDeletionSheetView({
    title,
    isPrivate,
    isPending,
    isBusy,
    onConfirm,
    onKeep,
}: Props) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    return (
        <DrawerContent>
            <div className="flex flex-col gap-3.5 px-5 pt-3 pb-6">
                <DrawerTitle className="font-display text-[22px]">
                    {t('deletion.title', { title })}
                </DrawerTitle>
                <DrawerDescription className="text-[15px] text-muted-foreground">
                    {t(
                        isPrivate
                            ? 'deletion.descriptionPrivate'
                            : 'deletion.description',
                    )}
                </DrawerDescription>
                <div className="flex flex-col gap-2">
                    <Button
                        variant="destructive"
                        className={FULL_WIDTH}
                        disabled={isBusy}
                        aria-busy={isPending}
                        onClick={onConfirm}
                    >
                        {isPending ? (
                            <Spinner aria-label={t('sheet.deleting')} />
                        ) : (
                            t(
                                isPrivate
                                    ? 'sheet.confirmDeletePrivate'
                                    : 'sheet.confirmDelete',
                            )
                        )}
                    </Button>
                    <Button
                        variant="outline"
                        className={FULL_WIDTH}
                        disabled={isBusy}
                        onClick={onKeep}
                    >
                        {t('sheet.keep')}
                    </Button>
                </div>
            </div>
        </DrawerContent>
    );
}
