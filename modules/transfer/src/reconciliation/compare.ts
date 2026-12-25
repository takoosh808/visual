type Balances = { A: number; B: number };

export function compareBalances(expected: Balances, observed: Balances) {
  const difference = {
    A: observed.A - expected.A,
    B: observed.B - expected.B,
  };
  return {
    expected,
    observed,
    difference,
    matches: difference.A === 0 && difference.B === 0,
  };
}
