// Decision 0071: the pause between two lookups of the operating command, to stay polite with the public Photon.
export abstract class PlaceSearchPacer {
    abstract wait(): Promise<void>;
}
