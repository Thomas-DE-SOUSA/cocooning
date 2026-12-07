import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    AN_EXPO_OUTING_LABEL,
    AN_OUTING_LABEL_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    ACCEPT,
    anApiRefusal,
    anOutingLabelsGateway,
    API,
    JSON_BODY,
    SESSION_COOKIE,
} from './__tests__/outings-gateway-test.context';

const LABEL_ID = AN_EXPO_OUTING_LABEL.outingLabelId;
const CONCERT = { name: 'Concert', color: LabelColorEnum.PLUM };

describe('Feature: the PWA reaches the date labels of the couple (R7, R8)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('lists the labels, and asks for the starter ones, with the session cookie', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(AN_OUTING_LABEL_LIST));
        await expect(anOutingLabelsGateway().list()).resolves.toEqual(
            ok(AN_OUTING_LABEL_LIST),
        );
        await expect(anOutingLabelsGateway().createStarter()).resolves.toEqual(
            ok(AN_OUTING_LABEL_LIST),
        );
        const read = { headers: { ...ACCEPT, ...SESSION_COOKIE }, body: null };
        expect(fakeFetch.calls).toEqual([
            { url: `${API}/outing-labels`, method: 'GET', ...read },
            { url: `${API}/outing-labels/starter`, method: 'POST', ...read },
        ]);
    });

    it('creates with a trimmed name, edits name and colour together, deletes from a 204', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(AN_EXPO_OUTING_LABEL));
        await anOutingLabelsGateway().create({ ...CONCERT, name: ' Concert ' });
        await anOutingLabelsGateway().edit(LABEL_ID, CONCERT);
        fakeFetch.givenResponse(204, '');
        await expect(anOutingLabelsGateway().delete(LABEL_ID)).resolves.toEqual(
            ok(null),
        );
        const sent = {
            headers: { ...JSON_BODY, ...SESSION_COOKIE },
            body: JSON.stringify(CONCERT),
        };
        expect(fakeFetch.calls).toEqual([
            { url: `${API}/outing-labels`, method: 'POST', ...sent },
            {
                url: `${API}/outing-labels/${LABEL_ID}`,
                method: 'PATCH',
                ...sent,
            },
            expect.objectContaining({
                url: `${API}/outing-labels/${LABEL_ID}`,
                method: 'DELETE',
            }),
        ]);
    });

    it('returns a label still on a date with its backend code (R8)', async () => {
        const code = OutingsExceptionCodeEnum.OUTING_LABEL_IN_USE;
        fakeFetch.givenResponse(409, anApiRefusal(409, code));
        await expect(anOutingLabelsGateway().delete(LABEL_ID)).resolves.toEqual(
            fail({
                code: ApiErrorCodeEnum.CONFLICT,
                message: 'Refused',
                backendCode: code,
            }),
        );
    });

    it('refuses an empty name without calling the API', async () => {
        const result = await anOutingLabelsGateway().edit(LABEL_ID, {
            ...CONCERT,
            name: ' ',
        });
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(fakeFetch.calls).toEqual([]);
    });
});
