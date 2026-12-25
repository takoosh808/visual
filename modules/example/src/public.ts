import { quantity } from "./contracts.js";

export function parseQuantity(input: unknown): number {
  return quantity.parse(input);
}
