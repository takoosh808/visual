import { expect, test } from "vitest";
import fc from "fast-check";
import { parseQuantity } from "../src/public.js";

test("accepts only nonnegative integers", () => {
  fc.assert(
    fc.property(fc.integer(), (n) => {
      if (n < 0) expect(() => parseQuantity(n)).toThrow();
      else expect(parseQuantity(n)).toBe(n);
    }),
    { seed: 42 },
  );
  expect(() => parseQuantity(0.5)).toThrow();
});
