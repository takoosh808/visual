export const exercise = {
  title: "The film club books",
  task: "The film club copied its closing balances onto a worksheet. Check both figures against the bank records and correct the copy.",
  accounts: { A: "Film club", B: "Cinema" },
  history: {
    opening: { A: 3250, B: 500 },
    attempts: [
      { id: 1, from: "A", cents: 1275 },
      { id: 2, from: "A", cents: 2200 },
      { id: 3, from: "B", cents: 250 },
    ],
  },
  copy: { A: 2275, B: 1475 },
  reflection: "Which records support your changes? Explain how you checked both figures.",
};
