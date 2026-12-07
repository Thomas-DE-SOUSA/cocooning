import { Lock } from 'lucide-react';

// R1: « Mes dates » never reach the other partner.
export function SecretNote({ text }: { readonly text: string }) {
    return (
        <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <Lock
                aria-hidden
                className="size-4 flex-none"
            />
            {text}
        </p>
    );
}
