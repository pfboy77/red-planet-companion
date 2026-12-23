import { GameState } from "../types";

export function changeResource(state: GameState, resourceId: string, delta: number): GameState | null {
  const resource = state.resources.find((item) => item.id === resourceId);
  if (!resource || !Number.isSafeInteger(delta) || delta === 0) return null;
  const amount = resource.amount + delta;
  if (!Number.isSafeInteger(amount) || amount < 0) return null;
  return {
    ...state,
    resources: state.resources.map((item) => item.id === resourceId ? { ...item, amount } : item),
  };
}

export function runProduction(state: GameState): GameState {
  let resources = state.resources.map((resource) => ({ ...resource }));
  const energy = resources.find((resource) => resource.isEnergy);
  const heat = resources.find((resource) => resource.isHeat);
  if (energy && heat) {
    heat.amount += energy.amount;
    if (!Number.isSafeInteger(heat.amount)) return state;
    energy.amount = 0;
  }
  resources = resources.map((resource) => ({
    ...resource,
    amount: Math.max(0, resource.amount + resource.production + (resource.isMegaCredit ? state.tr : 0)),
  }));
  if (resources.some((resource) => !Number.isSafeInteger(resource.amount))) return state;
  return { ...state, resources };
}

export function resetGame(state: GameState): GameState {
  return { tr: 20, resources: state.resources.map((resource) => ({ ...resource, amount: 0, production: 0 })) };
}
