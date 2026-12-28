import { PassThrough } from 'node:stream';
import { Test } from '@nestjs/testing';
import { ShrinkPhotosCommandModule } from '../../src/commands/shrink-photos/shrink-photos-command.module';
import { runShrinkPhotosCommand } from '../../src/commands/shrink-photos/shrink-photos-command';
import { CapturedOutput, type CommandRun } from './captured-output';

// A real PNG of one white pixel: sharp reads it, so the command turns it into a JPEG.
export const ONE_PIXEL_PNG = new Uint8Array(
    Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
        'base64',
    ),
);

// The command's own module, on the storage directory of the E2E environment.
export async function runShrinkPhotos(
    args: readonly string[],
): Promise<CommandRun> {
    const input = new PassThrough();
    input.end();
    const output = new CapturedOutput();
    const errorOutput = new CapturedOutput();
    const exitCode = await runShrinkPhotosCommand(
        args,
        { input, output, errorOutput },
        async () => {
            const moduleRef = await Test.createTestingModule({
                imports: [ShrinkPhotosCommandModule],
            }).compile();
            return moduleRef.init();
        },
    );
    return { exitCode, output: output.text, errorOutput: errorOutput.text };
}
