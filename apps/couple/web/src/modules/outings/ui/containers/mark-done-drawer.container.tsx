'use client';

import { Drawer } from '@cocooning/design-system';
import { outingCommandGateway } from '../../gateways';
import { useMarkDoneSheet } from '../../hooks/use-mark-done-sheet';
import { MarkDoneSheetView } from '../views/mark-done-sheet.view';

type Props = {
    readonly isOpen: boolean;
    readonly opening: number;
    readonly outingId: string;
    readonly knownMemoryIds: readonly string[];
    readonly today: string;
    readonly isPrivate: boolean;
    readonly onClose: () => void;
};

// R12, R13: the « On l'a fait » sheet; each opening starts from today, an empty word and, on one of my dates, a
// memory mine alone.
export function MarkDoneDrawerContainer({
    isOpen,
    opening,
    onClose,
    ...props
}: Props) {
    return (
        <Drawer
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {opening === 0 ? null : (
                <MarkDoneSheetContainer
                    key={opening}
                    onClose={onClose}
                    {...props}
                />
            )}
        </Drawer>
    );
}

function MarkDoneSheetContainer({
    onClose,
    ...props
}: Omit<Props, 'isOpen' | 'opening'>) {
    const sheet = useMarkDoneSheet({
        gateway: outingCommandGateway,
        onClose,
        ...props,
    });
    return (
        <MarkDoneSheetView
            form={sheet.form}
            photo={sheet.photoField}
            visibility={sheet.visibility}
            isSaving={sheet.isSaving}
            onCancel={onClose}
            onSubmit={sheet.submit}
        />
    );
}
