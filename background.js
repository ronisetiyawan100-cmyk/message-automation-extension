// Message Automation Extension — background service worker
// Only job: fire a browser notification when a reminder the user created
// becomes due. It never opens chats and never sends messages.

const ALARM = "mae-reminder-check";

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(ALARM, { periodInMinutes: 1 });
});

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create(ALARM, { periodInMinutes: 1 });
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== ALARM) return;
  const { reminders = [] } = await chrome.storage.local.get("reminders");
  const now = Date.now();
  let changed = false;
  for (const r of reminders) {
    if (!r.done && r.dueAt <= now) {
      r.done = true;
      changed = true;
      chrome.notifications.create(`mae-${r.id}`, {
        type: "basic",
        iconUrl:
          "data:image/svg+xml," +
          encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
              '<rect width="100" height="100" rx="20" fill="#1a73e8"/>' +
              '<text x="50" y="68" font-size="52" text-anchor="middle" fill="#fff">M</text></svg>'
          ),
        title: "Message reminder",
        message: r.text,
        priority: 1
      });
    }
  }
  if (changed) await chrome.storage.local.set({ reminders });
});
