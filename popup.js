// Message Automation Extension — popup
// Templates + variables, user-triggered insert, reminders, import/export.
// Safety: insert-only (never auto-send), soft rate-limit warning.

const DEFAULT_TEMPLATES = [
  {
    id: "greeting",
    title: "Greeting",
    body: "Hi {name}, thanks for your message! How can I help you today?"
  },
  {
    id: "follow-up",
    title: "Follow-up",
    body: "Hi {name}, just following up on my previous message. Let me know if you need anything else."
  },
  {
    id: "thanks",
    title: "Thank you",
    body: "Thank you, {name}! I really appreciate it. Talk soon."
  },
  {
    id: "away",
    title: "Away / busy",
    body: "Hi {name}, I'm away right now and will reply properly as soon as I'm back. Thanks for your patience!"
  }
];

const RATE_LIMIT_PER_HOUR = 20;
const $ = (id) => document.getElementById(id);
const statusEl = $("status");

function setStatus(text, kind = "") {
  statusEl.textContent = text;
  statusEl.className = kind;
}

async function getTemplates() {
  const { templates } = await chrome.storage.local.get("templates");
  if (!templates) {
    await chrome.storage.local.set({ templates: DEFAULT_TEMPLATES });
    return DEFAULT_TEMPLATES;
  }
  return templates;
}

function fillVariables(body) {
  const now = new Date();
  return body
    .replaceAll("{name}", $("var-name").value.trim() || "there")
    .replaceAll("{date}", now.toLocaleDateString())
    .replaceAll("{time}", now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
}

async function checkRateLimit() {
  const { insertLog = [] } = await chrome.storage.local.get("insertLog");
  const hourAgo = Date.now() - 60 * 60 * 1000;
  const recent = insertLog.filter((t) => t > hourAgo);
  await chrome.storage.local.set({ insertLog: [...recent, Date.now()] });
  if (recent.length >= RATE_LIMIT_PER_HOUR) {
    setStatus(
      `⚠️ ${recent.length + 1} inserts in the last hour. Slow down — rapid ` +
        "identical messages can trigger platform spam limits or account restrictions.",
      "error"
    );
    return false;
  }
  return true;
}

async function insertTemplate(template) {
  const text = fillVariables(template.body);
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) return setStatus("No active tab found.", "error");
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: "MAE_INSERT", text });
    if (res && res.ok) {
      if (await checkRateLimit()) setStatus(res.note, "ok");
    } else {
      setStatus((res && res.error) || "Insert failed on this page.", "error");
    }
  } catch {
    setStatus(
      "This site isn't supported (or needs a refresh). Supported: WhatsApp Web, " +
        "Instagram, Threads, Messenger, Telegram Web, Gmail. Use Copy instead.",
      "error"
    );
  }
}

async function renderTemplates() {
  const templates = await getTemplates();
  const list = $("template-list");
  list.innerHTML = "";
  if (!templates.length) list.innerHTML = '<p class="muted">No templates yet.</p>';
  for (const t of templates) {
    const card = document.createElement("div");
    card.className = "template";
    const title = document.createElement("h3");
    title.textContent = t.title;
    const body = document.createElement("p");
    body.className = "body";
    body.textContent = t.body;
    const row = document.createElement("div");
    row.className = "row";

    const insertBtn = document.createElement("button");
    insertBtn.className = "insert";
    insertBtn.textContent = "Insert";
    insertBtn.onclick = () => insertTemplate(t);

    const copyBtn = document.createElement("button");
    copyBtn.className = "copy";
    copyBtn.textContent = "Copy";
    copyBtn.onclick = async () => {
      await navigator.clipboard.writeText(fillVariables(t.body));
      setStatus("Copied — paste it wherever you like.", "ok");
    };

    const delBtn = document.createElement("button");
    delBtn.className = "delete";
    delBtn.textContent = "Delete";
    delBtn.onclick = async () => {
      const all = await getTemplates();
      await chrome.storage.local.set({ templates: all.filter((x) => x.id !== t.id) });
      renderTemplates();
    };

    row.append(insertBtn, copyBtn, delBtn);
    card.append(title, body, row);
    list.append(card);
  }
}

async function renderReminders() {
  const { reminders = [] } = await chrome.storage.local.get("reminders");
  const list = $("reminder-list");
  list.innerHTML = "";
  if (!reminders.length) list.innerHTML = '<p class="muted">No reminders yet.</p>';
  for (const r of [...reminders].sort((a, b) => a.dueAt - b.dueAt)) {
    const card = document.createElement("div");
    card.className = "reminder" + (r.done ? " done" : "");
    const p = document.createElement("p");
    p.textContent = `${r.done ? "✓" : "⏰"} ${r.text} — ${new Date(r.dueAt).toLocaleString()}`;
    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "Delete";
    del.onclick = async () => {
      const { reminders: all = [] } = await chrome.storage.local.get("reminders");
      await chrome.storage.local.set({ reminders: all.filter((x) => x.id !== r.id) });
      renderReminders();
    };
    card.append(p, del);
    list.append(card);
  }
}

// Tabs
document.querySelectorAll(".tab").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b === btn));
    for (const name of ["templates", "reminders", "data"]) {
      $(`tab-${name}`).hidden = name !== btn.dataset.tab;
    }
  };
});

$("add-template").onclick = async () => {
  const title = $("new-title").value.trim();
  const body = $("new-body").value.trim();
  if (!title || !body) return setStatus("Give the template a title and a message.", "error");
  const templates = await getTemplates();
  templates.push({ id: `t-${Date.now()}`, title, body });
  await chrome.storage.local.set({ templates });
  $("new-title").value = "";
  $("new-body").value = "";
  setStatus("Template saved.", "ok");
  renderTemplates();
};

$("add-reminder").onclick = async () => {
  const text = $("reminder-text").value.trim();
  const when = $("reminder-when").value;
  if (!text || !when) return setStatus("Write the reminder and pick a date/time.", "error");
  const { reminders = [] } = await chrome.storage.local.get("reminders");
  reminders.push({ id: `r-${Date.now()}`, text, dueAt: new Date(when).getTime(), done: false });
  await chrome.storage.local.set({ reminders });
  $("reminder-text").value = "";
  setStatus("Reminder set — you'll get a browser notification.", "ok");
  renderReminders();
};

$("export").onclick = async () => {
  const templates = await getTemplates();
  const blob = new Blob([JSON.stringify({ templates }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "message-templates.json";
  a.click();
  URL.revokeObjectURL(url);
  setStatus("Templates exported.", "ok");
};

$("import").onchange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const templates = Array.isArray(data) ? data : data.templates;
    if (!Array.isArray(templates) || templates.some((t) => !t.title || !t.body)) {
      throw new Error("bad format");
    }
    await chrome.storage.local.set({
      templates: templates.map((t, i) => ({
        id: t.id || `imported-${Date.now()}-${i}`,
        title: String(t.title),
        body: String(t.body)
      }))
    });
    setStatus(`Imported ${templates.length} templates.`, "ok");
    renderTemplates();
  } catch {
    setStatus('Import failed — expected JSON like {"templates":[{"title":"…","body":"…"}]}.', "error");
  }
  event.target.value = "";
};

// Show which platform the active tab is (if supported)
(async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: "MAE_PING" });
    $("platform").textContent = `Current tab: ${res.platform} ✓ supported`;
  } catch {
    $("platform").textContent =
      "Current tab: not a supported chat site — Copy still works anywhere.";
  }
  renderTemplates();
  renderReminders();
})();
