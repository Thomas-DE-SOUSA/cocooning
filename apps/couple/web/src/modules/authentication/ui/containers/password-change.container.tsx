'use client';

import { Drawer } from '@cocooning/design-system';
import { useState } from 'react';
import { authenticationCommandGateway } from '../../gateways';
import { usePasswordChangeSheet } from '../../hooks/use-password-change-sheet';
import { PasswordChangeButtonView } from '../views/password-change-button.view';
import { PasswordChangeSheetView } from '../views/password-change-sheet.view';

// R8, in the « Ce téléphone » card of « Nous »: each opening starts from empty fields, never keeping a typed password.
export function PasswordChangeContainer() {
    const [isOpen, setIsOpen] = useState(false);
    const [opening, setOpening] = useState(0);
    const close = () => setIsOpen(false);
    return (
        <>
            <PasswordChangeButtonView
                onOpen={() => {
                    setOpening((count) => count + 1);
                    setIsOpen(true);
                }}
            />
            <Drawer
                open={isOpen}
                onOpenChange={(open) => {
                    if (!open) close();
                }}
            >
                {opening === 0 ? null : (
                    <PasswordChangeSheetContainer
                        key={opening}
                        onClose={close}
                    />
                )}
            </Drawer>
        </>
    );
}

function PasswordChangeSheetContainer({
    onClose,
}: {
    readonly onClose: () => void;
}) {
    const sheet = usePasswordChangeSheet({
        gateway: authenticationCommandGateway,
        onClose,
    });
    return (
        <PasswordChangeSheetView
            form={sheet.form}
            viewModel={{
                isPending: sheet.isPending,
                onCancel: onClose,
                onSubmit: sheet.submit,
            }}
        />
    );
}
