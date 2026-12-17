# Message Automation Extension

A free Chrome extension (Manifest V3) for **template messages and quick replies**
across the chat sites you already use. Write a template once, insert it into any
message box with one click — then **you** review it and press Send yourself.

🇮🇩 [Bahasa Indonesia di bawah](#bahasa-indonesia)

## Supported platforms

| Platform | Insert into message box |
|---|---|
| WhatsApp Web (`web.whatsapp.com`) | ✅ |
| Instagram (`instagram.com`) | ✅ |
| Threads (`threads.net` / `threads.com`) | ✅ |
| Messenger (`messenger.com`, Facebook Messages) | ✅ |
| Telegram Web (`web.telegram.org`) | ✅ |
| Gmail (`mail.google.com`, compose window) | ✅ |
| Anywhere else | Use **Copy** and paste |

## Features

- **Templates with variables** — `{name}`, `{date}`, `{time}` are filled in
  automatically when you insert or copy.
- **One-click insert** — fills the active chat/compose message box on supported
  sites. It never presses Send.
- **Copy fallback** — works on every website.
- **Reminders** — a scheduled list ("remind me to message…") with a browser
  notification when due.
- **Import / export** — back up or share your templates as JSON
  (see `templates.example.json`).
- **Rate-limit warning** — warns you after 20 inserts in an hour, so you don't
  trip platform spam limits.
- **Private by design** — everything is stored locally in your browser
  (`chrome.storage.local`). No server, no account, no tracking.

## Install (load unpacked)

1. Download this repo (**Code → Download ZIP**) and unzip it, or `git clone` it.
2. Open `chrome://extensions` in Chrome (also works in Edge/Brave/Arc).
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked** and select this folder.
5. Pin the extension, open a chat on a supported site, click the icon,
   pick a template → **Insert** → review → press Send yourself.

## Safety rules (please read)

- **This extension never auto-sends.** Insert only fills the box; sending is
  always your manual action.
- **No bulk / unsolicited messaging.** Sending identical messages to many
  people who didn't ask for them is spam and can get your account restricted
  or banned on every platform above.
- **Respect each platform's Terms of Service.** WhatsApp, Instagram, Threads,
  Messenger, Telegram, and Gmail all prohibit automated bulk messaging.
  Use templates to reply faster to people who messaged you — that's what
  this is for.
- **Pace yourself.** The built-in warning at 20 inserts/hour is a guardrail,
  not a target.

## Template format

```json
{
  "templates": [
    { "title": "Greeting", "body": "Hi {name}, thanks for your message!" }
  ]
}
```

## License

MIT — see [LICENSE](LICENSE).

---

## Bahasa Indonesia

Extension Chrome gratis (Manifest V3) untuk **template pesan dan balas cepat**
di semua situs chat: **WhatsApp Web, Instagram, Threads, Messenger,
Telegram Web, dan Gmail**. Tulis template sekali, masukkan ke kotak pesan
dengan satu klik — lalu **kamu sendiri** yang memeriksa dan menekan Kirim.

### Fitur

- **Template dengan variabel** — `{name}`, `{date}`, `{time}` terisi otomatis.
- **Insert satu klik** — mengisi kotak pesan chat/compose di situs yang
  didukung. Extension ini tidak pernah menekan tombol Kirim.
- **Tombol Copy** — bisa dipakai di website mana pun.
- **Pengingat (reminder)** — daftar terjadwal dengan notifikasi browser.
- **Import / export JSON** — backup atau bagikan template kamu.
- **Peringatan rate-limit** — diingatkan setelah 20 insert dalam sejam agar
  tidak kena batas spam platform.
- **Privat** — semua data tersimpan lokal di browser, tanpa server/akun.

### Cara pasang (load unpacked)

1. Download repo ini (**Code → Download ZIP**) lalu unzip, atau `git clone`.
2. Buka `chrome://extensions` di Chrome (bisa juga Edge/Brave/Arc).
3. Nyalakan **Developer mode** (kanan atas).
4. Klik **Load unpacked**, pilih folder ini.
5. Buka chat di situs yang didukung, klik ikon extension, pilih template →
   **Insert** → periksa → tekan Kirim sendiri.

### Aturan keamanan

- **Extension ini tidak pernah mengirim otomatis.** Insert hanya mengisi
  kotak pesan; mengirim selalu tindakan manual kamu.
- **Dilarang untuk spam/broadcast massal** ke orang yang tidak meminta —
  itu melanggar aturan semua platform di atas dan akunmu bisa dibatasi/diblokir.
- Pakai template untuk **membalas lebih cepat** orang yang menghubungimu.
  Itulah tujuan extension ini.

### Lisensi

MIT — lihat [LICENSE](LICENSE).
