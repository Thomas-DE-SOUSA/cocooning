// Numbers of sysexits.h, as the other commands: a shell script tells a typing mistake from a failure.
export const ShrinkPhotosExitCodeEnum = {
    SUCCESS: 0,
    FAILURE: 1,
    USAGE: 64,
} as const;

export type ShrinkPhotosExitCode =
    (typeof ShrinkPhotosExitCodeEnum)[keyof typeof ShrinkPhotosExitCodeEnum];
