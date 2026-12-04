import type {
    CardLink,
    CardSpecs,
} from '../../view-models/wish-page.view-model';
import { WishLinkCard } from './wish-link-card';
import { WishSpecs } from './wish-specs';

type Props = {
    readonly specs: CardSpecs;
    readonly note: string | null;
    readonly link: CardLink;
    readonly seeOnSiteLabel: string;
};

// R2, R14: the specs, the note and the shop of a wish or an idea, each left out when absent.
export function CardExtras({ specs, note, link, seeOnSiteLabel }: Props) {
    return (
        <>
            {specs === null ? null : <WishSpecs specs={specs} />}
            {note === null ? null : (
                <p className="rounded-2xl border border-border bg-card px-3.5 py-3 whitespace-pre-line">
                    {note}
                </p>
            )}
            {link === null ? null : (
                <WishLinkCard
                    href={link.href}
                    domain={link.domain}
                    label={seeOnSiteLabel}
                />
            )}
        </>
    );
}
