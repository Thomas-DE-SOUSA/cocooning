import { Button } from '@cocooning/design-system';
import { Plus } from 'lucide-react';

type Props = {
    readonly label: string;
    readonly onClick: () => void;
};

// R6: « ＋ Ajouter un produit », fixed above the tab bar, which already leaves room for the iPhone home bar.
export function AddGroceryBar({ label, onClick }: Props) {
    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10">
            <div className="mx-auto max-w-lg px-5">
                <Button
                    onClick={onClick}
                    className="pointer-events-auto h-13 w-full rounded-2xl text-base shadow-lg"
                >
                    <Plus
                        aria-hidden="true"
                        className="size-5"
                    />
                    {label}
                </Button>
            </div>
        </div>
    );
}
