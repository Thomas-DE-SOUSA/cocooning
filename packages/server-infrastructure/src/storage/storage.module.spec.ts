import { Test } from '@nestjs/testing';
import { FileStorage } from '@cocooning/shared-kernel/ports';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { LoggerModule } from '../logging';
import { StorageModule } from './storage.module';

describe('Feature: provide the FileStorage port', () => {
    let rootDirectory: string;

    beforeEach(async () => {
        rootDirectory = await mkdtemp(join(tmpdir(), 'cocooning-storage-'));
    });
    afterEach(async () => {
        await rm(rootDirectory, { recursive: true, force: true });
    });

    describe('Scenario: the API gives the root directory', () => {
        it('stores files under that directory', async () => {
            const moduleRef = await Test.createTestingModule({
                imports: [
                    LoggerModule.forRoot({ level: 'silent', pretty: false }),
                    StorageModule.forRootAsync({
                        useFactory: () => ({ rootDirectory }),
                    }),
                ],
            }).compile();
            await moduleRef.get(FileStorage).store({
                key: 'couple-1/photo.jpg',
                content: new Uint8Array([1, 2, 3]),
                contentType: 'image/jpeg',
            });
            await expect(
                readFile(join(rootDirectory, 'couple-1/photo.jpg')),
            ).resolves.toEqual(Buffer.from([1, 2, 3]));
        });

        it('shrinks a photo on its way to the disk (platform decision 0024)', async () => {
            const moduleRef = await Test.createTestingModule({
                imports: [
                    LoggerModule.forRoot({ level: 'silent', pretty: false }),
                    StorageModule.forRootAsync({
                        useFactory: () => ({ rootDirectory }),
                    }),
                ],
            }).compile();
            const png = await sharp({
                create: {
                    width: 2000,
                    height: 1000,
                    channels: 3,
                    background: '#336699',
                },
            })
                .png()
                .toBuffer();
            await moduleRef.get(FileStorage).store({
                key: 'couple-1/photo.png',
                content: new Uint8Array(png),
                contentType: 'image/png',
            });
            const stored = await moduleRef
                .get(FileStorage)
                .read('couple-1/photo.png');
            expect(stored?.contentType).toBe('image/jpeg');
            await expect(
                sharp(stored?.content).metadata(),
            ).resolves.toMatchObject({
                format: 'jpeg',
                width: 1280,
            });
        });
    });
});
