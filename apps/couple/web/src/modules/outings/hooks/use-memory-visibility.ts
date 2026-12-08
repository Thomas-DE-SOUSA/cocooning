import {
    type OutingVisibility,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { useState } from 'react';
import type { MemoryVisibilityChoice } from '../view-models/memory-visibility.view-model';

// R13: on one of my dates the memory stays mine alone unless I choose ours (decision 0074: the safe choice by
// default); a shared date stays shared, without a choice.
export function useMemoryVisibility(isPrivate: boolean): {
    readonly value: OutingVisibility;
    readonly choice: MemoryVisibilityChoice | null;
} {
    const [value, setValue] = useState<OutingVisibility>(
        isPrivate ? OutingVisibilityEnum.PRIVATE : OutingVisibilityEnum.SHARED,
    );
    return {
        value,
        choice: isPrivate ? { value, onChoose: setValue } : null,
    };
}
