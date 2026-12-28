import type { Writable } from 'node:stream';
import { z } from 'zod';
import {
    type ShrinkPhotosExitCode,
    ShrinkPhotosExitCodeEnum,
} from './shrink-photos-exit-code';

// Only the class name of an unexpected error: a file system error message quotes a path, which holds a coupleId.
export function reportShrinkPhotosFailure(
    error: unknown,
    errorOutput: Writable,
): ShrinkPhotosExitCode {
    if (error instanceof z.ZodError) {
        errorOutput.write(`Invalid environment:\n${z.prettifyError(error)}\n`);
        return ShrinkPhotosExitCodeEnum.FAILURE;
    }
    const name = error instanceof Error ? error.name : typeof error;
    errorOutput.write(`Unexpected failure: ${name}\n`);
    return ShrinkPhotosExitCodeEnum.FAILURE;
}
