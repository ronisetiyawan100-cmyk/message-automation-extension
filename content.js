// Message Automation Extension — content script
// Inserts text into the message box ONLY when the user clicks "Insert"
// in the popup. It never presses Send and never sends anything by itself.
(() => {
  const PLATFORM_SELECTORS = [
    // WhatsApp Web
    'footer div[contenteditable="true"]',
    'div[contenteditable="true"][data-tab="10"]',
    // Instagram / Threads / Messenger
    'div[contenteditable="true"][role="textbox"]',
    // Telegram Web
    'div.input-message-input[contenteditable="true"]',
    '#editable-message-text',
    // Gmail compose body
    'div[aria-label="Message Body"][contenteditable="true"]',
    'div[g_editable="true"]',
    // Generic fallbacks
    'textarea',
    'div[contenteditable="true"]',
    'input[type="text"]'
  ];

  function findMessageBox() {
    const active = document.activeElement;
    if (
      active &&
      (active.isContentEditable ||
        active.tagName === "TEXTAREA" ||
        (active.tagName === "INPUT" && active.type === "text"))
    ) {
      return active;
    }
    for (const selector of PLATFORM_SELECTORS) {
      const el = document.querySelector(selector);
      if (el && el.offsetParent !== null) return el;
    }
    return null;
  }

  function insertInto(el, text) {
    el.focus();
    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
      const proto =
        el.tagName === "TEXTAREA"
          ? window.HTMLTextAreaElement.prototype
          : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      const start = el.selectionStart ?? el.value.length;
      const end = el.selectionEnd ?? el.value.length;
      setter.call(el, el.value.slice(0, start) + text + el.value.slice(end));
      el.selectionStart = el.selectionEnd = start + text.length;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    if (el.isContentEditable) {
      // execCommand keeps the site's own editor state (React/Lexical) in sync.
      const ok = document.execCommand("insertText", false, text);
      if (!ok) {
        el.textContent += text;
        el.dispatchEvent(new InputEvent("input", { bubbles: true, data: text }));
      }
      return true;
    }
    return false;
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === "MAE_PING") {
      sendResponse({ ok: true, platform: location.hostname });
      return;
    }
    if (msg.type === "MAE_INSERT") {
      const box = findMessageBox();
      if (!box) {
        sendResponse({
          ok: false,
          error:
            "No message box found. Open a chat / compose window, click into the message box, then try again."
        });
        return;
      }
      try {
        const done = insertInto(box, String(msg.text || ""));
        sendResponse(
          done
            ? { ok: true, note: "Inserted. Review it, then press Send yourself." }
            : { ok: false, error: "Could not insert into this box." }
        );
      } catch (e) {
        sendResponse({ ok: false, error: String(e && e.message ? e.message : e) });
      }
    }
  });
})();
