/* Janik Services Ltd. — analytics & Google Ads / Microsoft Advertising conversion helper
 *
 * Nothing is sent until an ID below is filled in. Until then every call to
 * window.janikTrack() is a harmless no-op (add ?jtdebug=1 to the URL to see events in the console).
 *
 * TO ACTIVATE (Google Ads / GA4 / Microsoft Advertising — see README "Tracking"):
 *   gaMeasurementId  GA4 web data stream Measurement ID, looks like  G-XXXXXXXXXX
 *   adsId            Google Ads tag/conversion ID,        looks like  AW-XXXXXXXXXX
 *   adsLabels        per-conversion label (the part after the slash in  AW-XXXXXXXXXX/LABEL)
 *                    call_industrial / call_septic / quote_submit / septic_email  (all optional)
 *   msUetId          Microsoft Advertising UET Tag ID,    looks like  343295239
 *                    quote_form_submit  custom-event goal 93025124
 *                    phone_call_click   custom-event goal 93025125
 */
(function () {
  "use strict";

  var CONFIG = {
    gaMeasurementId: "",   // e.g. "G-XXXXXXXXXX"   <-- NEEDED
    adsId: "AW-944557950", // Google Ads account tag
    adsLabels: {
      call_industrial: "iGVkCNbYndAdEP6es8ID", // Click-to-call 1-250-699-1847
      call_septic: "4ITFCNnYndAdEP6es8ID",     // Click-to-call 1-250-567-9604
      quote_submit: "qQNaCNzYndAdEP6es8ID",    // Quote form submitted successfully
      septic_email: ""     // Tap on an "Email About Septic Pumping" button (optional)
    },
    msUetId: "343295239"   // Microsoft Advertising UET tag
  };

  var PHONES = { "12506991847": "industrial", "12505679604": "septic" };
  var debug = /[?&]jtdebug=1/.test(window.location.search);
  var googleEnabled = !!(CONFIG.gaMeasurementId || CONFIG.adsId);
  var enabled = !!(googleEnabled || CONFIG.msUetId);

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  if (googleEnabled) {
    window.gtag = window.gtag || gtag;
    gtag("js", new Date());
    if (CONFIG.gaMeasurementId) gtag("config", CONFIG.gaMeasurementId);
    if (CONFIG.adsId) gtag("config", CONFIG.adsId);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CONFIG.gaMeasurementId || CONFIG.adsId);
    document.head.appendChild(s);
  }

  if (CONFIG.msUetId) {
    window.uetq = window.uetq || [];
    var uet = document.createElement("script");
    uet.async = true;
    uet.src = "https://bat.bing.net/bat.js?ti=" + encodeURIComponent(CONFIG.msUetId);
    uet.onload = function () {
      var o = { ti: CONFIG.msUetId, enableAutoSpaTracking: true };
      o.q = window.uetq;
      window.uetq = new UET(o);
      window.uetq.push("pageLoad");
    };
    document.head.appendChild(uet);
  }

  // window.janikTrack("event_name", { ...params }[, "adsLabelKey"])
  window.janikTrack = function (name, params, labelKey) {
    params = params || {};
    if (debug && window.console) console.log("[janikTrack]", name, params, labelKey || "");
    if (!enabled) return;
    var p = {}; for (var k in params) p[k] = params[k];
    p.transport_type = "beacon";
    gtag("event", name, p);
    if (CONFIG.adsId && labelKey && CONFIG.adsLabels[labelKey]) {
      gtag("event", "conversion", { send_to: CONFIG.adsId + "/" + CONFIG.adsLabels[labelKey], transport_type: "beacon" });
    }
    if (CONFIG.msUetId && window.uetq) {
      if (labelKey === "quote_submit") {
        window.uetq.push("event", "quote_form_submit", { event_category: "lead", event_label: params.service || "quote" });
      }
      if (labelKey === "call_industrial" || labelKey === "call_septic") {
        window.uetq.push("event", "phone_call_click", { event_category: "contact", event_label: params.phone_line || labelKey });
      }
    }
  };

  function where(el) {
    if (el.closest(".mobile-call-bar")) return "sticky_call_bar";
    if (el.closest(".septic-modal")) return "septic_popup";
    if (el.closest(".topbar")) return "topbar";
    if (el.closest(".site-header")) return "header";
    if (el.closest(".hero")) return "hero";
    if (el.closest(".site-footer")) return "footer";
    if (el.closest("#contact, .contact")) return "contact";
    if (el.closest(".area, #area")) return "service_area";
    if (el.closest(".card")) return "service_card";
    return "page";
  }

  // Email taps: mailto: links marked data-track-topic="septic" fire septic_email_click
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href^='mailto:']");
    if (!a) return;
    var septic = a.getAttribute("data-track-topic") === "septic" || /septic/i.test(decodeURIComponent(a.getAttribute("href") || ""));
    window.janikTrack(septic ? "septic_email_click" : "click_to_email", {
      email_topic: septic ? "septic" : "general",
      link_location: where(a)
    }, septic ? "septic_email" : undefined);
  }, true);

  // Click-to-call on every tel: link (works for links added later too)
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href^='tel:']");
    if (!a) return;
    var digits = a.getAttribute("href").replace(/\D/g, "");
    var line = PHONES[digits] || "other";
    window.janikTrack("click_to_call", {
      phone_line: line,
      phone_number: "+" + digits,
      link_location: where(a)
    }, line === "septic" ? "call_septic" : "call_industrial");
  }, true);
})();
