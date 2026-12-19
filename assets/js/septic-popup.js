/* Janik Services Ltd. — residential septic pumping popup */
(function () {
  "use strict";
  var KEY = "janikSepticPopupDismissed";
  var modal = document.getElementById("septic-modal");
  if (!modal) return;
  try { if (window.sessionStorage.getItem(KEY)) return; } catch (e) {}

  var card = modal.querySelector(".septic-modal__card");
  var step1 = document.getElementById("septic-step-1");
  var step2 = document.getElementById("septic-step-2");
  var lastFocus = null;

  function track(name, params) { if (window.janikTrack) window.janikTrack(name, params || {}); }
  function remember() { try { window.sessionStorage.setItem(KEY, "1"); } catch (e) {} }

  function open() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("septic-modal-open");
    void modal.offsetWidth; // start the entrance transition
    modal.classList.add("is-open");
    card.focus({ preventScroll: true });
    track("septic_popup_view");
  }

  function close(after) {
    remember();
    modal.classList.remove("is-open");
    document.body.classList.remove("septic-modal-open");
    document.removeEventListener("keydown", onKey);
    window.setTimeout(function () {
      modal.hidden = true;
      if (typeof after === "function") after();
      else if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }, 250);
  }

  function onKey(e) {
    if (e.key === "Escape") { track("septic_popup_dismiss", { via: "escape" }); close(); return; }
    if (e.key !== "Tab") return;
    var f = Array.prototype.slice.call(modal.querySelectorAll("button, a[href]")).filter(function (el) {
      return el.offsetParent !== null;
    });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === card)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  modal.addEventListener("click", function (e) {
    var closer = e.target.closest("[data-septic-close]");
    if (!closer) return;
    if (closer.tagName === "BUTTON" && closer.closest("#septic-step-1") && !closer.classList.contains("septic-modal__x")) track("septic_popup_no");
    else track("septic_popup_dismiss", { via: closer.classList.contains("septic-modal__backdrop") ? "backdrop" : closer.classList.contains("septic-modal__x") ? "x" : "back" });
    close();
  });

  document.getElementById("septic-yes").addEventListener("click", function () {
    track("septic_popup_yes");
    step1.hidden = true;
    step2.hidden = false;
    var call = step2.querySelector("a[href^='tel:']");
    if (call) call.focus({ preventScroll: true });
  });

  var mailto = document.getElementById("septic-mailto");
  if (mailto) mailto.addEventListener("click", function () {
    // let the mailto: link open the visitor's email app, then tidy the popup away
    window.setTimeout(function () { close(); }, 150);
  });

  document.getElementById("septic-email").addEventListener("click", function (e) {
    e.preventDefault();
    track("septic_popup_form_click");
    close(function () {
      var select = document.getElementById("service");
      if (select) {
        for (var i = 0; i < select.options.length; i++) {
          if (/residential septic/i.test(select.options[i].text)) { select.selectedIndex = i; break; }
        }
      }
      var target = document.getElementById("quote") || document.getElementById("contact");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      var name = document.getElementById("name");
      if (name) window.setTimeout(function () { name.focus({ preventScroll: true }); }, 600);
    });
  });

  window.setTimeout(function () {
    open();
    document.addEventListener("keydown", onKey);
  }, 400);
})();
