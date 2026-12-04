import type { ReactNode } from 'react';

type Props = {
    readonly id: string;
    readonly title: string;
    readonly children: ReactNode;
};

// R15: a part of « À offrir », « Dans sa liste » or « Mes idées », named by its heading.
export function GiftsSection({ id, title, children }: Props) {
    return (
        <section
            aria-labelledby={id}
            className="flex flex-col gap-2.5"
        >
            <h2
                id={id}
                className="mx-1 text-sm font-semibold tracking-wide text-muted-foreground uppercase"
            >
                {title}
            </h2>
            <ul className="flex flex-col gap-2.5">{children}</ul>
        </section>
    );
}
