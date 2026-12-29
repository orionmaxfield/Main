// forms.js — the one place the site's forms are wired up.
// Loaded by index.html, start-here.html, writing.html, writing/not-lazy.html and contact.html.
//
// Orion: create the form at formspree.io and paste the endpoint here.
// It looks like "https://formspree.io/f/abcdwxyz". One Formspree form is enough for the
// whole site: every submission carries a _subject line that says which page it came from.
// While this is empty, the forms and the words that promise a reply or an email stay hidden,
// and a short honest line shows instead. Paste the endpoint and they all come back.
var FORMSPREE_ENDPOINT = "";

// Orion: the address you want visitors to use. Shown in the "coming soon" fallback and on
// the contact page ("Or email me directly"). Leave empty to show no address.
var CONTACT_EMAIL = "";

// Optional. The four signup forms (worksheet / seven-day sheet / new pieces) were written for
// an email provider (Buttondown, Kit, MailerLite). Paste that provider's form URL here and
// the signup forms post there instead of Formspree. Leave empty to send signups to Formspree.
var SIGNUP_ENDPOINT = "";

(function () {
  function hasEmail() { return /.+@.+\..+/.test(CONTACT_EMAIL); }

  // "Or email me directly" on the contact page. The link is added only when there is an address.
  document.querySelectorAll("[data-email-line]").forEach(function (line) {
    line.hidden = !hasEmail();
    if (!hasEmail()) return;
    var a = document.createElement("a");
    a.href = "mailto:" + CONTACT_EMAIL;
    a.textContent = CONTACT_EMAIL;
    line.appendChild(a);
  });

  // Show or hide the words around each form, so the page never promises what it can't do.
  // [data-when-form="contact|signup"] starts hidden and shows once that form can send.
  // [data-when-no-form="contact|signup"] shows until then.
  var canSend = {
    contact: /^https:\/\//.test(FORMSPREE_ENDPOINT) || hasEmail(),
    signup: /^https:\/\//.test(SIGNUP_ENDPOINT || FORMSPREE_ENDPOINT)
  };
  document.querySelectorAll("[data-when-form]").forEach(function (el) {
    el.hidden = !canSend[el.dataset.whenForm];
  });
  document.querySelectorAll("[data-when-no-form]").forEach(function (el) {
    el.hidden = canSend[el.dataset.whenNoForm];
  });

  document.querySelectorAll("form[data-formspree]").forEach(function (form) {
    var button = form.querySelector('button[type="submit"]');
    var soon = form.querySelector(".form-soon");
    var error = form.querySelector(".form-error");
    var endpoint = form.dataset.formspree === "signup" && SIGNUP_ENDPOINT ? SIGNUP_ENDPOINT : FORMSPREE_ENDPOINT;

    if (!/^https:\/\//.test(endpoint)) {
      // Not wired up yet: keep the button disabled and show the fallback.
      button.disabled = true;
      if (soon && hasEmail()) {
        soon.appendChild(document.createTextNode(" Email me at "));
        var a = document.createElement("a");
        a.href = "mailto:" + CONTACT_EMAIL;
        a.textContent = CONTACT_EMAIL;
        soon.appendChild(a);
        soon.appendChild(document.createTextNode("."));
      }
      return;
    }

    form.action = endpoint;
    button.disabled = false;
    if (soon) soon.hidden = true;

    var thanks = new URL(form.dataset.thanks || "thanks.html", window.location.href).href;
    var label = button.textContent;

    // Post to Formspree without leaving the page, then go to the thanks page.
    // Same shape as the Treasure Valley site: fetch + Accept: application/json.
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      button.disabled = true;
      button.textContent = "Sending…";
      if (error) error.hidden = true;
      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      }).then(function (res) {
        if (!res.ok) throw new Error("bad response");
        window.location.assign(thanks);
      }).catch(function () {
        if (error) error.hidden = false;
        button.disabled = false;
        button.textContent = label;
      });
    });
  });
})();
