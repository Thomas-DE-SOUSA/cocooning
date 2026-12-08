// R17: whether this phone already read why « Autour de moi » asks for its position; the position itself is never kept.
export abstract class AroundMeExplanationGateway {
    abstract wasExplained(): boolean;
    abstract rememberExplained(): void;
}
