'use client';

import { outingCommandGateway } from '../../gateways';
import { useDeletionQuestion } from '../../hooks/use-deletion-question';
import { useDrawerOpen } from '../../hooks/use-drawer-open';
import { useDrawerTarget } from '@/shared/application/drawer-target/use-drawer-target';
import { useMapsHref } from '../../hooks/use-maps-href';
import { useOutingCommands } from '../../hooks/use-outing-commands';
import type { OutingDetail } from '../../view-models/outing-page.view-model';
import type { OutingSheetTarget } from '../../view-models/outing-sheet.view-model';
import { OutingActions } from '../components/outing-actions';
import { OutingDetailView } from '../views/outing-detail.view';
import { MarkDoneDrawerContainer } from './mark-done-drawer.container';
import { OutingDrawerContainer } from './outing-drawer.container';

type Props = { readonly outing: OutingDetail };

// R1, R12 to R14: « On l'a fait » or « On y retourne », « Modifier » in the sheet, « Supprimer » after one more question.
export function OutingContainer({ outing }: Props) {
    const { card } = outing;
    const commands = useOutingCommands({
        gateway: outingCommandGateway,
        backHref: outing.backHref,
    });
    const deletion = useDeletionQuestion();
    const sheet = useDrawerTarget<OutingSheetTarget>();
    const done = useDrawerOpen();
    const mapsHref = useMapsHref(card.address);
    return (
        <>
            <OutingDetailView
                outing={outing}
                mapsHref={mapsHref}
                actions={
                    <OutingActions
                        name={card.name}
                        isDone={outing.isDone}
                        isShared={card.isShared}
                        pending={commands.pending}
                        isBusy={commands.isBusy}
                        isDeletionAsked={deletion.isAsked}
                        onDone={done.open}
                        onRevisit={() => commands.revisit(card.outingId)}
                        onEdit={() => sheet.open(outing.edition)}
                        onAskDeletion={deletion.ask}
                        onConfirmDeletion={() =>
                            commands.deleteOuting(card.outingId)
                        }
                        onKeep={deletion.keep}
                    />
                }
            />
            <OutingDrawerContainer
                target={sheet.target}
                isOpen={sheet.isOpen}
                opening={sheet.opening}
                labels={outing.labels}
                onClose={sheet.close}
            />
            <MarkDoneDrawerContainer
                isOpen={done.isOpen}
                opening={done.opening}
                outingId={card.outingId}
                knownMemoryIds={outing.memories.map(
                    ({ outingMemoryId }) => outingMemoryId,
                )}
                today={outing.today}
                isPrivate={!card.isShared}
                onClose={done.close}
            />
        </>
    );
}
