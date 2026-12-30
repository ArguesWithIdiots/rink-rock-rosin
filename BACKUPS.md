# Backup and recovery

## On an Android phone or iPhone

Use **Settings → Backup & recovery** in the browser or installed app where you actually play. Each browser and home-screen installation can have a separate save.

**Save backup file** downloads a dated JSON file. Copy that file to your desktop or another safe location. **Restore from file** works offline. This is available on the home Wi-Fi test site too. The test site uses plain HTTP, so it does not accept private recovery codes.

**Desktop backup** is optional. It needs a reachable receiver on the same secure site. Paste the private code from your desktop into **Recovery code** and tap **Check recovery code**. If the profile is empty, choose **Connect this device**, then **Back up now**. Connecting alone does not send your save. If it already holds progress, review the date and totals before choosing how to restore. On a new phone, install the app first and enter the same code inside the app.

Use one profile per person. Someone who has a code and can reach the service can read and change that profile. A code does not contain your save. Keep the backup files and code safe. No hardware or browser fingerprint is collected.

## What gets restored

- Points, purchases, the selected music, quiz history, puzzle progress, unfinished projects, creations and settings are included. Audio files and the desktop access code are excluded.
- **Merge progress** combines collected items and completed puzzles. The incoming save supplies active activities and drafts. The higher lifetime total wins, raised only if needed to cover the combined purchases. Importing a save twice does not add the point totals together.
- **Replace progress** takes the incoming progress. Both choices keep display and sound preferences unless you select the checkbox.
- **Review pre-restore save** offers the previous local state. Choose **Replace progress** and include settings for a full undo. This fallback is replaced each time a restore succeeds. File restores and undo disconnect the desktop profile so an older file cannot silently overwrite the desktop.
- A restore from the desktop remembers the profile on the receiving device without uploading anything. Disconnect the old device when moving. This is backup and recovery, not live multiplayer sync. If another browser has already changed the desktop copy, use **Review desktop copy** and merge or replace. Save a file first if both browsers have unfinished drafts.

## On the desktop

Run from the project directory with Node 24 and the installed project dependencies.

```sh
npm run build
npm run desktop -- create player
npm run desktop
```

Create each profile once. The setup command refuses to overwrite an existing label. For a separate test profile substitute a different label, such as `android-test`. Start the service again after restarting the desktop with `npm run desktop`. The local test app runs at [127.0.0.1 port 4180](http://127.0.0.1:4180/).

The private directory is `~/.local/share/rink-rock-rosin/backups/`. Each label has a recovery code file, for example `player.txt`. Each profile has a directory named after the SHA-256 digest of the unhyphenated lowercase code. It holds the last ten numbered JSON backups. An older JSON file can be imported manually. Keep a separate copy of this directory if you want protection from desktop disk loss. Files are protected by OS permissions and are not encrypted by the app.

## Before enabling remote phones

The receiver binds to desktop loopback only. Publishing the static site alone enables file backup. For remote desktop backups, route only the exact same-origin **/api/backup** path over HTTPS to the local receiver through a private tunnel or equivalent proxy. Never expose the preview server, code files or backup directory. Preserve Authorization, If-Match, ETag and no-store behavior, disable request body and credential logging, and rate-limit the endpoint. Keep the phone and receiver on compatible backup formats.

Run one receiver per directory. The receiver validates saves up to 8 MiB and rejects stale writes. Only **Back up now** uploads progress. If the desktop sleeps or the phone is offline, play continues locally. Tap **Back up now** again after reconnecting. There are no background retries. Check **Last backup** or use **Back up now** before retiring a device. Progress made since the last successful backup only exists on the original device.
