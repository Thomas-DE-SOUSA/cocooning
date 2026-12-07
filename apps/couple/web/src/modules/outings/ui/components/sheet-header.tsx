'use client';

import {
    Button,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
} from '@cocooning/design-system';

type Props = {
    readonly title: string;
    readonly description: string;
    readonly cancelLabel: string;
    readonly onCancel: () => void;
};

// The top row of a sheet of the Dates tab: cancel and the title; the button that saves closes the form below.
export function SheetHeader(props: Props) {
    return (
        <>
            <DrawerHeader className="grid grid-cols-[1fr_auto_1fr]">
                <Button
                    variant="ghost"
                    className="justify-self-start px-3 text-primary"
                    onClick={props.onCancel}
                >
                    {props.cancelLabel}
                </Button>
                <DrawerTitle className="text-xl">{props.title}</DrawerTitle>
            </DrawerHeader>
            <DrawerDescription className="sr-only">
                {props.description}
            </DrawerDescription>
        </>
    );
}
