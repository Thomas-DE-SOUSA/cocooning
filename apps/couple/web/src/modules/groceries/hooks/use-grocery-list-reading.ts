import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { useCallback, useRef, useState } from 'react';
import type { GroceryListGateway } from '../gateways/ports/grocery-list.gateway';

// R10: the list as last read, starting from the one the page read. `reread` replaces it without reloading the page; an
// answer older than the last asked is dropped, and a failed one keeps the list shown until the next signal or the
// return to the foreground reads it again.
export function useGroceryListReading(
    gateway: GroceryListGateway,
    kind: GroceryListKind,
    initial: GroceryListResponse,
) {
    const [list, setList] = useState(initial);
    const lastReadRef = useRef(0);
    const reread = useCallback(async () => {
        lastReadRef.current += 1;
        const asked = lastReadRef.current;
        const result = await gateway.read(kind);
        if (asked !== lastReadRef.current || !result.success) return;
        setList(result.value);
    }, [gateway, kind]);
    return { list, setList, reread };
}
