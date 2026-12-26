import { chapters } from "../chapters/page.mjs";
import { problems } from "../problems/page.mjs";
import { showPractice } from "../practice/ui.mjs";
import { showRepair } from "../repair/ui.mjs";
import { styles } from "./styles.mjs";

export function mountNavigation(finishDrawing) {
  const lesson = document.querySelector("main");
  const title = document.title;
  lesson.insertAdjacentHTML(
    "beforebegin",
    `
    <style>${styles}</style>
    <nav aria-label="Classroom" id="classroom">
      <a href="#lesson">Lesson</a>
      <a href="#chapters">Chapters</a>
      <a href="#problems">Problems</a>
    </nav>
    ${chapters}${problems}
  `,
  );
  const nav = document.getElementById("classroom");
  const pages = [...document.querySelectorAll(".directory")];
  document.getElementById("open-posters").onclick = () =>
    showPractice("Back to problems");
  document.getElementById("open-films").onclick = () => showRepair();

  function route(initial) {
    const active = pages.find((page) => location.hash === "#" + page.id);
    if (active || !initial) finishDrawing();
    for (const dialog of document.querySelectorAll("dialog[open]"))
      dialog.close();
    lesson.hidden = Boolean(active);
    for (const page of pages) page.hidden = page !== active;
    for (const link of nav.querySelectorAll("a")) {
      if (link.hash === (active ? "#" + active.id : "#lesson"))
        link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    document.title = active
      ? active.querySelector("h1").textContent + " ? Visual"
      : title;
    if (!initial || active) {
      const heading = (active ?? lesson).querySelector("h1");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  window.addEventListener("hashchange", () => route(false));
  route(true);
}
