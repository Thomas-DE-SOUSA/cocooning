import type { Writable } from 'node:stream';
import { z } from 'zod';
import {
    type LocateOutingsExitCode,
    LocateOutingsExitCodeEnum,
} from './locate-outings-exit-code';

// Only the class name of an unexpected error: a database error message may quote an address (core.md rule 33).
export function reportLocateOutingsFailure(
    error: unknown,
    errorOutput: Writable,
): LocateOutingsExitCode {
    if (error instanceof z.ZodError) {
        errorOutput.write(`Invalid environment:\n${z.prettifyError(error)}\n`);
        return LocateOutingsExitCodeEnum.FAILURE;
    }
    const name = error instanceof Error ? error.name : typeof error;
    errorOutput.write(`Unexpected failure: ${name}\n`);
    return LocateOutingsExitCodeEnum.FAILURE;
}
