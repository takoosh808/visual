import { challenge } from "../practice/challenge.mjs";
import { exercise } from "../repair/exercise.mjs";

export const problems = `
  <section id="problems" class="directory" hidden aria-labelledby="problem-list">
    <h1 id="problem-list" tabindex="-1">Problems</h1>
    <p>Choose either case. Each has its own records and saves your submitted work in this browser.</p>
    <article>
      <svg class="art" aria-hidden="true" viewBox="0 0 150 110">
        <path fill="#fad491" d="M23 19L103 11L114 88L31 99Z"/>
        <path fill="#fffbe5" d="M44 10L129 23L118 101L33 88Z"/>
        <path fill="#ff9679" d="M84 24L91 42L111 47L94 57L94 77L78 64L59 71L66 52L54 37L75 39Z"/>
        <path d="M53 80L105 88"/>
      </svg>
      <span class="tab">Make a payment</span>
      <h2>${challenge.title}</h2>
      <p>Settle the art club’s bill and use your ledger to explain the result.</p>
      <button id="open-posters" class="action" aria-haspopup="dialog">Open poster practice →</button>
    </article>
    <article>
      <svg class="art" aria-hidden="true" viewBox="0 0 150 110">
        <path fill="#80c6c3" d="M19 42L128 42L129 98L18 97Z"/>
        <path fill="#fff6da" d="M17 25L123 4L127 20L20 42Z"/>
        <path d="M35 23L48 35M60 18L73 30M85 13L99 24M110 9L122 20M35 58L110 59M35 76L110 77M70 59L70 94"/>
      </svg>
      <span class="tab">Check the accounts</span>
      <h2>${exercise.title}</h2>
      <p>A club treasurer needs your help. Compare a worksheet with the bank’s records and correct the closing balances.</p>
      <button id="open-films" class="action" aria-haspopup="dialog">Open film club practice →</button>
    </article>
  </section>`;
