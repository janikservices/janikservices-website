/* Janik Services Ltd. — vanilla JS */
(function () {
  "use strict";

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
      nav.classList.toggle("is-open", !open);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
        nav.classList.remove("is-open");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        toggle.click();
        toggle.focus();
      }
    });
  }

  // Footer year
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Active nav link highlighting
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav__list a"));
  if ("IntersectionObserver" in window && links.length) {
    var map = {};
    links.forEach(function (l) {
      var href = l.getAttribute("href") || "";
      if (href.charAt(0) !== "#" || href.length < 2) return;
      var sec = document.querySelector(href);
      if (sec) map[sec.id] = l;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.remove("is-active"); });
          if (map[en.target.id]) map[en.target.id].classList.add("is-active");
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  
  // Pre-select service in quote form when a card CTA links to #quote
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-preselect-service]");
    if (!btn) return;
    var sel = document.getElementById("service");
    if (sel) sel.value = btn.getAttribute("data-preselect-service") || "";
  });

  // Quote form
  var form = document.getElementById("quote");
  if (!form) return;
  var status = document.getElementById("form-status");
  var TO = "Janikservices@gmail.com";
  function track(name, params, label) { if (window.janikTrack) window.janikTrack(name, params, label); }

  function setStatus(msg, ok) {
    status.textContent = msg;
    status.className = "form__status " + (ok ? "is-ok" : "is-error");
  }

  function validate() {
    var ok = true;
    ["name", "phone", "location"].forEach(function (id) {
      var el = document.getElementById(id);
      var bad = !el.value.trim();
      el.classList.toggle("is-invalid", bad);
      el.setAttribute("aria-invalid", String(bad));
      if (bad && ok) { el.focus(); ok = false; }
    });
    var email = document.getElementById("email");
    if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      email.classList.add("is-invalid");
      if (ok) email.focus();
      ok = false;
    } else {
      email.classList.remove("is-invalid");
    }
    return ok;
  }

  function collect() {
    var fd = new FormData(form);
    return {
      name: (fd.get("name") || "").trim(),
      company: (fd.get("company") || "").trim(),
      phone: (fd.get("phone") || "").trim(),
      email: (fd.get("email") || "").trim(),
      service: (fd.get("service") || "").trim(),
      location: (fd.get("location") || "").trim(),
      details: (fd.get("details") || "").trim()
    };
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var hp = document.getElementById("website");
    if (hp && hp.value) return; // bot
    if (!validate()) {
      setStatus("Please fill in your name, phone and the address / site location.", false);
      if (status) status.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    var d = collect();
    var mode = form.getAttribute("data-endpoint") || "mailto";

    if (mode === "mailto") {
      var subject = "Quote request" + (d.service ? " – " + d.service : "") + " – " + d.name;
      var body = [
        "Name: " + d.name,
        "Company: " + d.company,
        "Phone: " + d.phone,
        "Email: " + d.email,
        "Service needed: " + d.service,
        "Address / site location: " + d.location,
        "",
        "What do you need help with?",
        d.details
      ].join("\n");
      track("quote_form_mailto_open", { form_id: "quote", service: d.service || "" });
      window.location.href = "mailto:" + TO + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      setStatus("Your email app should open with the request filled in. If it doesn't, email " + TO + " or call 1-250-699-1847.", true);
      return;
    }

    // Formspree / Cloudflare Worker / Pages Function: POST the form data
    setStatus("Sending…", true);
    var payload = mode === "formspree" ? new FormData(form) : JSON.stringify(d);
    var opts = { method: "POST", body: payload, headers: { Accept: "application/json" } };
    if (mode !== "formspree") opts.headers["Content-Type"] = "application/json";
    fetch(form.action, opts)
      .then(function (r) {
        if (!r.ok) throw new Error("Request failed");
        track("generate_lead", { form_id: "quote", lead_type: "quote_request", service: d.service || "", method: mode }, "quote_submit");
        form.reset();
        setStatus("Thanks! Your quote request was sent. We'll be in touch soon.", true);
      })
      .catch(function () {
        setStatus("Sorry, something went wrong. Please call 1-250-699-1847 or email " + TO + ".", false);
      });
  });
})();
