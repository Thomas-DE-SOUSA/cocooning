import { PassThrough } from 'node:stream';
import { Test } from '@nestjs/testing';
import {
    PlaceSearch,
    PlaceSearchPacer,
} from '@cocooning/couple-server-business-logic/outings';
import { LocateOutingsCommandModule } from '../../src/commands/locate-outings/locate-outings-command.module';
import { runLocateOutingsCommand } from '../../src/commands/locate-outings/locate-outings-command';
import type { FakePlaceSearch } from '../outings/fake-place-search';
import { CapturedOutput, type CommandRun } from './captured-output';

// No real pause in the specs: each wait is counted.
export class CountingPlaceSearchPacer extends PlaceSearchPacer {
    waits = 0;

    override wait(): Promise<void> {
        this.waits += 1;
        return Promise.resolve();
    }
}

// The command's own module on the test database, with the fake Photon of the spec and no pause.
export async function runLocateOutings(
    args: readonly string[],
    placeSearch: FakePlaceSearch,
    pacer: CountingPlaceSearchPacer,
): Promise<CommandRun> {
    const input = new PassThrough();
    input.end();
    const output = new CapturedOutput();
    const errorOutput = new CapturedOutput();
    const exitCode = await runLocateOutingsCommand(
        args,
        { input, output, errorOutput },
        async () => {
            const moduleRef = await Test.createTestingModule({
                imports: [LocateOutingsCommandModule],
            })
                .overrideProvider(PlaceSearch)
                .useValue(placeSearch)
                .overrideProvider(PlaceSearchPacer)
                .useValue(pacer)
                .compile();
            return moduleRef.init();
        },
    );
    return { exitCode, output: output.text, errorOutput: errorOutput.text };
}
