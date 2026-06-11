import type { GameEventInput, GameState } from "../domain/types";

export type FlowProps = {
  state: GameState;
  onCommit: (event: GameEventInput) => void;
  onClose: () => void;
};

