import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import {
    A_PLANNED_OUTING_LIST,
    AN_OUTING_LABEL_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { ok } from '@cocooning/shared-kernel/utils';
import { createOutingsModule } from './outings.module';

describe('Feature: the web app builds the outings use cases', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('reads the session only when a use case runs', async () => {
        const reads: string[] = [];
        const outings = createOutingsModule('http://api.test', 5000, () => {
            reads.push('session');
            return Promise.resolve('session-token-1');
        });
        expect(reads).toEqual([]);

        fakeFetch.givenResponse(200, JSON.stringify(A_PLANNED_OUTING_LIST));
        await outings.listPlannedOutings.execute();

        expect(reads).toEqual(['session']);
    });

    it('builds the label use cases on the same session', async () => {
        const outings = createOutingsModule('http://api.test', 5000, () =>
            Promise.resolve('session-token-1'),
        );
        fakeFetch.givenResponse(200, JSON.stringify(AN_OUTING_LABEL_LIST));
        await expect(outings.listOutingLabels.execute()).resolves.toEqual(
            ok(AN_OUTING_LABEL_LIST),
        );
        await outings.createStarterOutingLabels.execute();
        expect(fakeFetch.calls.map(({ url }) => url)).toEqual([
            'http://api.test/outing-labels',
            'http://api.test/outing-labels/starter',
        ]);
    });
});
