import type { INestApplicationContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import {
    shrinkStoredPhotos,
    type StoredPhotosShrinkReport,
} from '@cocooning/server-infrastructure/storage';
import type { Environment } from '../../env';
import type { CommandTerminal } from '../command-terminal';
import { reportShrinkPhotosFailure } from './report-shrink-photos-failure';
import { ShrinkPhotosCommandModule } from './shrink-photos-command.module';
import {
    type ShrinkPhotosExitCode,
    ShrinkPhotosExitCodeEnum,
} from './shrink-photos-exit-code';

const USAGE = 'Usage: shrink-photos\n';

export type ShrinkPhotosContextFactory = () => Promise<INestApplicationContext>;

const createContext: ShrinkPhotosContextFactory = () =>
    NestFactory.createApplicationContext(ShrinkPhotosCommandModule, {
        logger: false,
    });

const summaryOf = (report: StoredPhotosShrinkReport): string =>
    `Photos shrunk: ${report.shrunk} shrunk, ${report.alreadySmall} already small, ` +
    `${report.unreadable} unreadable; ${report.bytesBefore} bytes before, ${report.bytesAfter} bytes after\n`;

async function shrinkPhotos(
    createApplicationContext: ShrinkPhotosContextFactory,
    terminal: CommandTerminal,
): Promise<ShrinkPhotosExitCode> {
    const app = await createApplicationContext();
    try {
        const rootDirectory = app
            .get<ConfigService<Environment, true>>(ConfigService)
            .getOrThrow('FILE_STORAGE_DIRECTORY', { infer: true });
        terminal.output.write(
            summaryOf(await shrinkStoredPhotos(rootDirectory)),
        );
        return ShrinkPhotosExitCodeEnum.SUCCESS;
    } finally {
        await app.close();
    }
}

// Platform decision 0024: counts and bytes only, never a key nor a couple (core.md rule 33).
export async function runShrinkPhotosCommand(
    args: readonly string[],
    terminal: CommandTerminal,
    createApplicationContext: ShrinkPhotosContextFactory = createContext,
): Promise<ShrinkPhotosExitCode> {
    if (args.length > 0) {
        terminal.errorOutput.write(USAGE);
        return ShrinkPhotosExitCodeEnum.USAGE;
    }
    try {
        return await shrinkPhotos(createApplicationContext, terminal);
    } catch (error) {
        return reportShrinkPhotosFailure(error, terminal.errorOutput);
    }
}
