// Copy button: web pages can't link to edge:// addresses.
const copy = document.getElementById("copy");
if (navigator.clipboard) {
  copy.hidden = false;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText("edge://extensions");
      copy.textContent = "Copied";
      setTimeout(() => { copy.textContent = "Copy"; }, 2000);
    } catch {
      getSelection().selectAllChildren(document.getElementById("address"));
    }
  };
}

// Demo: runs the extension's own find.js, in browsers built like Edge.
const tryIt = document.getElementById("try");
if (window.chrome && CSS.highlights && window.runTouchFind) {
  tryIt.hidden = false;
  tryIt.onclick = () => {
    // Start with a word highlighted, so there are matches to see straight away.
    if (!window.__touchFind && getSelection().isCollapsed) {
      getSelection().selectAllChildren(document.getElementById("demo-word"));
    }
    window.runTouchFind();
  };
}
