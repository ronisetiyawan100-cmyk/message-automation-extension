---
name: message-automation-extension
description: Help a user write, organize, import, and export message templates for the Message Automation Extension (WhatsApp Web, Instagram, Threads, Messenger, Telegram Web, Gmail), and set message reminders. Insert-only, manual send — never bulk or unsolicited messaging.
---

# Message Automation Extension — agent skill

Use this skill when a user wants help with reply templates for chat platforms,
or wants a templates JSON file for the extension in this repo.

## What you can do

1. **Write templates** — short, natural replies with variables:
   `{name}` (recipient name), `{date}`, `{time}`.
   Ask: platform, purpose (greeting / follow-up / thanks / away / sales reply /
   support), tone (formal / friendly), language.
2. **Produce import-ready JSON** in exactly this shape:

   ```json
   { "templates": [ { "title": "Greeting", "body": "Hi {name}, …" } ] }
   ```

   Tell the user: extension popup → **Import / Export** → choose the file.
   Warn that import replaces current templates (export a backup first).
3. **Explain install** — `chrome://extensions` → Developer mode →
   Load unpacked → select the repo folder.
4. **Plan reminders** — list who to message and when; the user adds them in
   the popup's Reminders tab (the extension notifies, it does not send).

## Hard rules

- **Never** help create bulk, unsolicited, or spam messaging workflows,
  auto-send scripts, or ways around platform rate limits / bans.
- Templates are for replying to people who contacted the user, or contacts
  who expect the message. If a request is mass outreach to strangers,
  decline that part and offer a compliant alternative (e.g. an opt-in
  broadcast list, a public post, or ads).
- Keep templates honest: no fake reviews, fake scarcity, or impersonation.
- Remind users they press Send themselves and should personalize `{name}`
  and review every message before sending.
