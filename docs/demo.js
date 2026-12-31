window.runTouchFind = () => {
const chrome = { runtime: {
  onMessage: { addListener() {}, removeListener() {} },
  sendMessage: () => Promise.resolve(1),
} };
(() => {
  // Tapping the toolbar button again closes the bar.
  const picked = () => {
    const sel = getSelection();
    const text = String(sel).trim().split("\n")[0].slice(0, 100);
    return text ? { text, range: sel.getRangeAt(0).cloneRange() } : null;
  };
  // With the bar open, newly highlighted text is searched; otherwise the button closes it.
  if (window.__touchFind) return window.__touchFind(picked());
  const first = picked();

  // The bar lives in its own frame, so the page never sees what is typed into it.
  const host = document.createElement("iframe");
  host.title = "Find on page";
  host.style.cssText = "position:fixed;top:8px;right:8px;z-index:2147483647;border:0;margin:0;padding:0;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,.4);visibility:visible;opacity:1;box-sizing:content-box;max-width:none;max-height:none;min-width:0;min-height:0";
  document.documentElement.append(host);
  const doc = host.contentDocument;
  doc.body.style.margin = "0";
  doc.documentElement.style.overflow = "hidden";
  doc.body.innerHTML = `<style>
    div{display:flex;gap:3px;align-items:center;padding:4px;background:#fff;color:#111;border:1px solid #777;border-radius:8px;font:14px system-ui;width:max-content}
    input,button{font:15px system-ui;height:36px;box-sizing:border-box;border:1px solid #999;border-radius:8px;background:#fff;color:#111}
    input{width:148px;min-width:0;padding:0 8px}
    button{min-width:36px;padding:0;touch-action:manipulation}
    span{min-width:40px;text-align:center}
    span.none{color:#a83232;font-weight:600}
    svg{display:block;margin:auto;fill:none;stroke:currentColor;stroke-width:2}
    text{fill:currentColor;stroke:none;font:17px system-ui;text-anchor:middle}
    button[aria-pressed=true]{background:#0b3d91;border-color:#0b3d91;color:#fff}
    @media (prefers-color-scheme:dark){
      span.none{color:#e08585}
      div{background:#2b2b2b;color:#f2f2f2;border-color:#666}
      input,button{background:#1f1f1f;color:#f2f2f2;border-color:#666;color-scheme:dark}
      button[aria-pressed=true]{background:#8ab4f8;border-color:#8ab4f8;color:#0b1f44}
    }
  </style>
  <div><input type="search" placeholder="Find on page" aria-label="Find on page" enterkeyhint="search">
  <button data-opt aria-pressed="false" aria-label="Match case" title="Match case"><svg width="34" height="30" viewBox="11 12 34 30"><text x="28" y="34" style="font-size:19px">Aa</text></svg></button>
  <button data-opt aria-pressed="false" aria-label="Match whole word" title="Match whole word"><svg width="34" height="30" viewBox="11 12 34 30"><text x="28" y="34">ab</text><path d="M15 35v4h26v-4"/></svg></button>
  <span></span>
  <button aria-label="Previous match">▲</button><button aria-label="Next match">▼</button><button aria-label="Close">✕</button></div>`;

  const input = doc.querySelector("input");
  const count = doc.querySelector("span");
  const [matchCase, wholeWord, prev, next, close] = doc.querySelectorAll("button");
  const isOn = (b) => b.getAttribute("aria-pressed") === "true";
  const wordChar = /[\p{L}\p{M}\p{N}_]/u;
  let hits = [], now = 0, timer;

  function search() {
    hits = [];
    now = 0;
    const fold = (t) => (isOn(matchCase) ? t : t.toLowerCase());
    const q = fold(input.value);
    if (q) {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let node; (node = walker.nextNode()); ) {
        const el = node.parentElement;
        if (!el || el.closest("script,style,noscript") || !el.checkVisibility({ visibilityProperty: true })) continue;
        const text = fold(node.data);
        for (let i = text.indexOf(q); i !== -1; i = text.indexOf(q, i + q.length)) {
          if (isOn(wholeWord) && (wordChar.test(text.charAt(i - 1)) || wordChar.test(text.charAt(i + q.length)))) continue;
          const r = document.createRange();
          r.setStart(node, Math.min(i, node.length));
          r.setEnd(node, Math.min(i + q.length, node.length));
          hits.push(r);
        }
      }
    }
    CSS.highlights.set("tf-all", new Highlight(...hits));
    show();
  }

  // Undo the page's zoom so the bar stays the same size on screen.
  function unzoom(zoom) {
    host.style.transformOrigin = "top right";
    host.style.transform = `scale(${1 / zoom})`;
    host.style.top = host.style.right = `${12 / zoom}px`;
  }
  const onZoom = (msg) => { if (msg.zoom) unzoom(msg.zoom); };
  chrome.runtime.onMessage.addListener(onZoom);
  chrome.runtime.sendMessage("getZoom").then(unzoom);

  function fit() {
    const bar = doc.querySelector("div");
    // Round up: with Windows display scaling the bar can be a fraction of a pixel wider.
    const box = bar.getBoundingClientRect();
    host.style.width = Math.ceil(box.width) + "px";
    host.style.height = Math.ceil(box.height) + "px";
  }

  function show() {
    CSS.highlights.delete("tf-now");
    count.textContent = input.value ? `${hits.length ? now + 1 : 0}/${hits.length}` : "";
    count.classList.toggle("none", Boolean(input.value) && !hits.length);
    fit();
    if (!hits.length) return;
    const current = new Highlight(hits[now]);
    current.priority = 1;
    CSS.highlights.set("tf-now", current);
    hits[now].startContainer.parentElement.scrollIntoView({ block: "center" });
  }

  const step = (d) => {
    if (!hits.length) return;
    now = (now + d + hits.length) % hits.length;
    show();
  };

  function quit() {
    clearTimeout(timer);
    CSS.highlights.delete("tf-all");
    CSS.highlights.delete("tf-now");
    host.remove();
    chrome.runtime.onMessage.removeListener(onZoom);
    delete window.__touchFind;
  }
  // Search the highlighted text, starting at the copy that was highlighted.
  function use({ text, range }) {
    input.value = text;
    clearTimeout(timer);
    search();
    now = Math.max(0, hits.findIndex((r) => r.compareBoundaryPoints(Range.START_TO_START, range) >= 0));
    getSelection().removeAllRanges();
    show();
  }
  window.__touchFind = (sel) => (sel ? use(sel) : quit());

  input.oninput = () => { clearTimeout(timer); timer = setTimeout(search, 200); };
  input.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "Enter") step(e.shiftKey ? -1 : 1);
    if (e.key === "Escape") quit();
  };
  for (const b of [matchCase, wholeWord]) {
    b.onclick = () => { b.setAttribute("aria-pressed", !isOn(b)); clearTimeout(timer); search(); };
  }
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  close.onclick = quit;
  fit();
  host.contentWindow.focus();
  input.focus();
  if (first) use(first);
})();

};
