// Sample course lesson: steps beside the embedded MakeCode Arcade editor.
// Uses MakeCode's iframe "controller" mode (?controller=1), the same protocol
// as the local embed test. This preview saves the project in this browser only
// (localStorage). In the full course, the page will load and save the project
// on our own server under the grown-up's account.
(function () {
  var BASE = "https://arcade.makecode.com/";
  var ORIGIN = "https://arcade.makecode.com";
  var KEY = "lum-course-sample-lesson-1";
  var iframe = document.getElementById("editor");
  var status = document.getElementById("save-status");
  if (!iframe) return;

  function setStatus(text) { if (status) status.textContent = text; }

  function readSaved() {
    try {
      var raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) { return null; }
  }

  function loadEditor() {
    iframe.src = BASE + "?controller=1";
  }

  window.addEventListener("message", function (ev) {
    if (ev.source !== iframe.contentWindow) return;
    if (ev.origin !== ORIGIN) return;
    var msg = ev.data || {};
    if (msg.type !== "pxthost") return;
    if (msg.action === "workspacesync") {
      var saved = readSaved();
      msg.projects = saved ? [saved] : [];
      iframe.contentWindow.postMessage(msg, ORIGIN);
      setStatus(saved ? "Welcome back. Your saved game is open." : "Ready. Your new project is open.");
    } else if (msg.action === "workspacesave" && msg.project) {
      try {
        localStorage.setItem(KEY, JSON.stringify(msg.project));
        setStatus("Saved in this browser.");
      } catch (err) {
        setStatus("Couldn't save in this browser.");
      }
    }
  });

  var reset = document.getElementById("reset-sample");
  if (reset) reset.addEventListener("click", function () {
    if (!window.confirm("Start this sample over? The game saved in this browser for this lesson will be cleared.")) return;
    try { localStorage.removeItem(KEY); } catch (err) {}
    loadEditor();
    setStatus("Cleared. A new project is opening.");
  });

  loadEditor();
})();
