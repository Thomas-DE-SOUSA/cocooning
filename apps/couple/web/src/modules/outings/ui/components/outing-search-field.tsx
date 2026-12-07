'use client';

import { Button, Input } from '@cocooning/design-system';
import { Search } from 'lucide-react';

type Props = {
    readonly label: string;
    readonly placeholder: string;
    readonly cancelLabel: string;
    readonly query: string;
    readonly onQueryChange: (query: string) => void;
    readonly onCancel: () => void;
};

const SEARCH_ID = 'outing-search';

// R9: one search for our dates and for new places; « Annuler » empties it and goes back to the list.
export function OutingSearchField(props: Props) {
    const isSearching = props.query !== '';
    return (
        <div className="flex items-center gap-2.5">
            <div className="relative min-w-0 flex-1">
                <Search
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                    id={SEARCH_ID}
                    type="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    aria-label={props.label}
                    placeholder={props.placeholder}
                    value={props.query}
                    onChange={(event) =>
                        props.onQueryChange(event.target.value)
                    }
                    className="h-12 rounded-[14px] pl-10"
                />
            </div>
            {isSearching ? (
                <Button
                    variant="ghost"
                    className="flex-none px-2 text-[15px] font-semibold text-primary"
                    onClick={props.onCancel}
                >
                    {props.cancelLabel}
                </Button>
            ) : null}
        </div>
    );
}
