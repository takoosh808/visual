import { challenge } from "../practice/challenge.mjs";
import { exercise } from "../repair/exercise.mjs";

export const problems = `
  <section id="problems" class="directory" hidden aria-labelledby="problem-list">
    <h1 id="problem-list" tabindex="-1">Problems</h1>
    <p>Choose either case. Each has its own records and saves your submitted work in this browser.</p>
    <article>
      <span class="tab">Make a payment</span>
      <h2>${challenge.title}</h2>
      <p>Settle the art club?s bill and use your ledger to explain the result.</p>
      <button id="open-posters" class="action" aria-haspopup="dialog">Open poster practice ?</button>
    </article>
    <article>
      <span class="tab">Check the accounts</span>
      <h2>${exercise.title}</h2>
      <p>A club treasurer needs your help. Compare a worksheet with the bank?s records and correct the closing balances.</p>
      <button id="open-films" class="action" aria-haspopup="dialog">Open film club practice ?</button>
    </article>
  </section>`;
