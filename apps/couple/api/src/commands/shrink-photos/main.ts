import { runShrinkPhotosCommand } from './shrink-photos-command';

void runShrinkPhotosCommand(process.argv.slice(2), {
    input: process.stdin,
    output: process.stdout,
    errorOutput: process.stderr,
}).then((exitCode) => {
    process.exitCode = exitCode;
});
