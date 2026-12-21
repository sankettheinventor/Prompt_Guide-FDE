// Prompt Guide: theme toggle, anatomy strip, catalogue filters, copy and fill-in.
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  // Theme: light, dark, or follow the system (no stored choice).
  const toggle = $(".theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const root = document.documentElement;
      const current = root.dataset.theme ||
        (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      const next = current === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) { /* storage unavailable */ }
    });
  }

  // Anatomy strip: explain a part, and on prompt pages jump to it.
  $$(".strip").forEach((strip) => {
    const note = $(".strip-note", strip);
    $$(".strip-cell", strip).forEach((cell) => {
      cell.addEventListener("click", () => {
        $$(".strip-cell", strip).forEach((c) => c.setAttribute("aria-pressed", "false"));
        cell.setAttribute("aria-pressed", "true");
        const where = cell.dataset.where === "Cached" ? "Above the cache boundary." :
          cell.dataset.where === "Variable" ? "Below the cache boundary, changes each run." : "Kept in the library, not sent to the model.";
        note.textContent = cell.dataset.label + ". " + cell.dataset.why + " " + where;
        const id = cell.dataset.target;
        const target = id && document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
          target.classList.add("is-flash");
          setTimeout(() => target.classList.remove("is-flash"), 1600);
        } else if (id) {
          note.textContent += " This part isn't in the text you copy.";
        }
      });
    });
  });

  // Catalogue filters.
  const list = $("#list");
  if (list) {
    const rows = $$(".cat-row", list);
    const q = $("#q"), fc = $("#f-category"), fe = $("#f-effort"), fs = $("#f-status");
    const count = $("#count"), empty = $("#empty");
    const params = new URLSearchParams(location.search);
    if (params.get("q")) q.value = params.get("q");
    if (params.get("area")) fc.value = params.get("area");
    const apply = () => {
      const words = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let shown = 0;
      rows.forEach((r) => {
        const ok = (!fc.value || r.dataset.category === fc.value) &&
          (!fe.value || r.dataset.effort === fe.value) &&
          (!fs.value || r.dataset.status === fs.value) &&
          words.every((w) => r.dataset.text.includes(w));
        r.hidden = !ok;
        if (ok) shown++;
      });
      count.textContent = shown === rows.length ? `Showing all ${rows.length} prompts.` : `Showing ${shown} of ${rows.length} prompts.`;
      empty.hidden = shown !== 0;
    };
    [q, fc, fe, fs].forEach((el) => el.addEventListener("input", apply));
    apply();
  }

  // Copy and fill-in on prompt pages.
  const dataEl = $("#prompt-data");
  if (dataEl) {
    const data = JSON.parse(dataEl.textContent);
    const status = $(".copy-status");
    const filled = () => {
      let i = 0;
      return data.text.replace(/\{\{([\s\S]*?)\}\}/g, (m) => {
        const field = $(`textarea[data-slot="${i++}"]`);
        return field && field.value.trim() ? field.value : m;
      });
    };
    const copy = async (text, label) => {
      try {
        await navigator.clipboard.writeText(text);
      } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (err) { status.textContent = "Copy failed. Select the prompt text and copy it manually."; ta.remove(); return; }
        ta.remove();
      }
      status.textContent = label;
      setTimeout(() => { status.textContent = ""; }, 4000);
    };
    $$("[data-copy]").forEach((btn) => btn.addEventListener("click", () => {
      if (btn.dataset.copy === "filled") {
        const text = filled();
        const left = (text.match(/\{\{/g) || []).length;
        copy(text, left ? `Copied filled prompt. ${left} slot${left > 1 ? "s" : ""} still empty.` : "Copied filled prompt.");
      } else {
        copy(data.text, "Copied prompt.");
      }
    }));
  }
})();
