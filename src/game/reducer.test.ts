import { createInitialGameState } from "./model";
import { changeResource, resetGame, runProduction } from "./reducer";

test("resource addition rejects unsafe integers without changing state", () => {
  const state = createInitialGameState();
  const resource = state.resources[0];
  resource.amount = Number.MAX_SAFE_INTEGER - 1;
  expect(changeResource(state, resource.id, 1)?.resources[0].amount).toBe(Number.MAX_SAFE_INTEGER);
  for (const delta of [2, Infinity, NaN, 0.5]) {
    expect(changeResource(state, resource.id, delta)).toBeNull();
  }
  expect(resource.amount).toBe(Number.MAX_SAFE_INTEGER - 1);
});

test("production rejects unsafe results atomically, including energy transfers", () => {
  const state = createInitialGameState();
  const heat = state.resources.find(resource => resource.isHeat)!;
  const energy = state.resources.find(resource => resource.isEnergy)!;
  heat.amount = Number.MAX_SAFE_INTEGER;
  energy.amount = 1;
  expect(runProduction(state)).toEqual(state);
  heat.amount -= 1;
  heat.production = 1;
  expect(runProduction(state)).toEqual(state);
  heat.production = 0;
  expect(runProduction(state).resources.find(resource => resource.isHeat)?.amount).toBe(Number.MAX_SAFE_INTEGER);
  state.resources[0].amount = Number.MAX_SAFE_INTEGER - 19;
  expect(runProduction(state)).toEqual(state);
});

test("resource changes reject subtraction beyond the current amount", () => {
  const state = createInitialGameState();
  const steel = state.resources.find((resource) => resource.name === "Steel")!;
  expect(changeResource(state, steel.id, -1)).toBeNull();
  expect(state.resources.find((resource) => resource.id === steel.id)?.amount).toBe(0);
});

test("production transfers energy to heat and adds TR to MC", () => {
  const state = createInitialGameState();
  state.resources.find((resource) => resource.name === "Energy")!.amount = 3;
  state.resources.find((resource) => resource.name === "Energy")!.production = 2;
  const next = runProduction(state);
  expect(next.resources.find((resource) => resource.name === "Heat")?.amount).toBe(3);
  expect(next.resources.find((resource) => resource.name === "Energy")?.amount).toBe(2);
  expect(next.resources.find((resource) => resource.name === "MC")?.amount).toBe(20);
});

test("reset returns the canonical initial values", () => {
  const state = createInitialGameState();
  state.tr = 40;
  state.resources[0].amount = 10;
  const next = resetGame(state);
  expect(next.tr).toBe(20);
  expect(next.resources.every((resource) => resource.amount === 0 && resource.production === 0)).toBe(true);
});
