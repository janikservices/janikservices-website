/* Service landing pages — short quote form. Same Formspree + tracking path as #quote. */
(function () {
  "use strict";

  var form = document.getElementById("quote-fast");
  if (!form) return;

  var status = document.getElementById("quote-fast-status");
  var TO = "Janikservices@gmail.com";
  var phone = form.getAttribute("data-call-phone") || "1-250-699-1847";
  function track(name, params, label) { if (window.janikTrack) window.janikTrack(name, params, label); }

  function field(id) { return document.getElementById(id); }

  function setStatus(msg, ok) {
    if (!status) return;
    status.textContent = msg;
    status.className = "form__status " + (ok ? "is-ok" : "is-error");
  }

  function validate() {
    var ok = true;
    ["quote-fast-name", "quote-fast-phone", "quote-fast-location", "quote-fast-details"].forEach(function (id) {
      var el = field(id);
      var bad = !el.value.trim();
      el.classList.toggle("is-invalid", bad);
      el.setAttribute("aria-invalid", String(bad));
      if (bad && ok) { el.focus(); ok = false; }
    });
    return ok;
  }

  function collect() {
    var fd = new FormData(form);
    return {
      name: (fd.get("name") || "").trim(),
      phone: (fd.get("phone") || "").trim(),
      service: (fd.get("service") || "").trim(),
      location: (fd.get("location") || "").trim(),
      details: (fd.get("details") || "").trim()
    };
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var hp = field("quote-fast-website");
    if (hp && hp.value) return;
    if (!validate()) {
      setStatus("Please fill in your name, phone, location or town, and a short job description.", false);
      if (status) status.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    var d = collect();
    var mode = form.getAttribute("data-endpoint") || "mailto";

    if (mode === "mailto") {
      var subject = "Quote request" + (d.service ? " – " + d.service : "") + " – " + d.name;
      var body = [
        "Name: " + d.name,
        "Phone: " + d.phone,
        "Service needed: " + d.service,
        "Address / site location: " + d.location,
        "",
        "What do you need help with?",
        d.details
      ].join("\n");
      track("quote_form_mailto_open", { form_id: "quote", service: d.service || "" });
      window.location.href = "mailto:" + TO + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      setStatus("Your email app should open with the request filled in. If it doesn't, email " + TO + " or call " + phone + ".", true);
      return;
    }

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
        setStatus("Sorry, something went wrong. Please call " + phone + " or email " + TO + ".", false);
      });
  });
})();
