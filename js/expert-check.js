/* =========================================================
   YORK ENGLISH — Expert level check (expert-check.html)

   Price and payment button come from SITE.shop.expertCheck in components.js:
   - price set   → shown on the page, e.g. "S$45"
   - payLink set → "Book and pay" opens your Stripe Payment Link
                   (cards, Apple Pay, Google Pay)
   - payLink empty → "Order now" opens the enquiry form instead
   After paying, Stripe sends buyers back to expert-check?paid=1,
   which shows a thank-you message here.
   ========================================================= */
(function () {
  const cfg = ((window.YORK_SITE || {}).shop || {}).expertCheck || {};
  const $ = (s) => document.querySelector(s);
  const price = String(cfg.price || "").trim();
  const link = String(cfg.payLink || "").trim();
  const canPay = /^https:\/\/[^\s"'<>]+$/.test(link);

  const amount = $("[data-ec-price]");
  if (amount) {
    if (price) amount.textContent = price;
    else amount.classList.add("is-ask");
  }

  const buy = $("[data-ec-buy]");
  if (buy && canPay) {
    buy.href = link;
    buy.firstChild.textContent = "Book and pay ";
    const note = $("[data-ec-paynote]");
    if (note) note.textContent = "Pay securely by card, Apple Pay or Google Pay.";
    const step = $("[data-ec-step1]");
    if (step) step.textContent = "Pay online by card, Apple Pay or Google Pay. It takes a minute.";
  } else {
    const step = $("[data-ec-step1]");
    if (step) step.textContent = "Send the short order form. We email you how to pay.";
  }

  if (new URLSearchParams(location.search).get("paid") === "1") {
    const box = $("[data-ec-paid]");
    if (box) {
      box.hidden = false;
      requestAnimationFrame(() => box.scrollIntoView({ block: "center" }));
    }
  }
})();
