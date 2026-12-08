import type { INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { LocateOutingsUseCase } from '@cocooning/couple-server-business-logic/outings';
import type { CommandTerminal } from '../command-terminal';
import { LocateOutingsCommandModule } from './locate-outings-command.module';
import {
    type LocateOutingsExitCode,
    LocateOutingsExitCodeEnum,
} from './locate-outings-exit-code';
import { reportLocateOutingsFailure } from './report-locate-outings-failure';

const USAGE = 'Usage: locate-outings\n';

export type LocateOutingsContextFactory =
    () => Promise<INestApplicationContext>;

const createContext: LocateOutingsContextFactory = () =>
    NestFactory.createApplicationContext(LocateOutingsCommandModule, {
        logger: false,
    });

async function locateOutings(
    createApplicationContext: LocateOutingsContextFactory,
    terminal: CommandTerminal,
): Promise<LocateOutingsExitCode> {
    const app = await createApplicationContext();
    try {
        const { found, notFound, failed } = await app
            .get(LocateOutingsUseCase)
            .execute();
        terminal.output.write(
            `Outings located: ${found} found, ${notFound} not found, ${failed} failed\n`,
        );
        return LocateOutingsExitCodeEnum.SUCCESS;
    } finally {
        await app.close();
    }
}

// Counts only, never a name nor an address (core.md rule 33). The spec passes its own context, with a fake Photon.
export async function runLocateOutingsCommand(
    args: readonly string[],
    terminal: CommandTerminal,
    createApplicationContext: LocateOutingsContextFactory = createContext,
): Promise<LocateOutingsExitCode> {
    if (args.length > 0) {
        terminal.errorOutput.write(USAGE);
        return LocateOutingsExitCodeEnum.USAGE;
    }
    try {
        return await locateOutings(createApplicationContext, terminal);
    } catch (error) {
        return reportLocateOutingsFailure(error, terminal.errorOutput);
    }
}
