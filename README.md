# WOOMBIE.EXE — Birthday Release

A small interactive birthday website, built with plain HTML, CSS and JavaScript.
No frameworks, no build step, no installs. It runs as a static site, so GitHub Pages hosts it for free.

> Spoiler note for the author: there is a hidden terminal. Click the **WOOMBIE.EXE v29.0** label in the
> top-left corner (or press the `` ` `` key). Commands: `help`, `whoami`, `version`, `status`, `secret`, `genius`, `clear`.
> Do not tell him where it is.

## 1. What is inside

```
birthday-experience/
├── index.html            Page structure (no personal text lives here)
├── css/
│   └── styles.css        All visual design; colours, fonts and spacing are CSS variables at the top
├── js/
│   ├── config.js         ★ ALL personal content. This is the only file you need to edit.
│   └── script.js         The behaviour (animations, music player, terminal). No personal text.
├── assets/
│   └── audio/
│       └── birthday-track.mp3     ← you add this file
└── README.md
```

## 2. Add the song

1. Use an `.mp3` (if you have a screen recording, convert it to MP3 first; this also keeps the file small).
2. Rename it exactly `birthday-track.mp3` (all lowercase; GitHub Pages is case-sensitive, so `Birthday-Track.mp3` will not work).
3. Put it in `assets/audio/`.

Using another filename? Change `music.file` in `js/config.js` to match.
Under ~10 MB is comfortable; GitHub rejects files over 100 MB. To convert a recording yourself: `ffmpeg -i recording.mp4 -vn -c:a libmp3lame -b:a 128k birthday-track.mp3`.
If the file is missing or the browser cannot decode it, everything else still works and the player shows "Track unavailable".

Browsers never allow music to start by itself. The song starts when he clicks **EXECUTE EXPERIENCE**
(or earlier, if he presses play in the top-right player).

## 3. Edit the content

Open `js/config.js` in any text editor. Everything is grouped by section:

| Block | What it controls |
|---|---|
| `recipient` | Name, age, age difference |
| `project` | Title, version, signature |
| `nicknames` | The list of nicknames (the last one is treated as "the one that stuck") |
| `music` | File path, track label, volume, whether to start on first click |
| `terminal` | Opening lines, the hidden terminal's commands and the secret message |
| `profile` | Section 02 text |
| `personalMessages` | Section 03 statements and their small margin notes |
| `commit`, `letter` | Section 04 and the letter itself |
| `ending` | Section 05 text and footer |

Inside any text you can use placeholders so things stay in sync. Examples:
`{name}`, `{age}`, `{ageOrdinal}` (29th), `{version}`, `{ageDifferenceWord}` (eight),
`{lastNickname}`, `{author}`. Put `^` in front to capitalise, e.g. `{^ageDifferenceWord}`.
The full list is at the top of `config.js`.

Change `age` to 30 and the version, headings, letter greeting and everything else update by themselves.

Tip: keep the quotation marks and commas as they are. If the page goes blank after an edit,
you most likely deleted a quote or comma. Undo and try again.

## 4. Run it on your computer

Easiest: double-click `index.html`. It opens in your browser.

Slightly better (behaves exactly like the real website): from inside the folder run

```
python3 -m http.server 8000
```

then visit `http://localhost:8000`. (Any "static file server" works. There is nothing to install for the project itself.)

## 5. Put it on GitHub Pages

1. Create a free account at https://github.com and click **New repository**. Name it e.g. `birthday`. Choose **Public**.
2. On the new repository page click **uploading an existing file**.
3. Drag in the **contents** of the `birthday-experience` folder (`index.html`, `css`, `js`, `assets`, `README.md`).
   Make sure `index.html` sits at the top level of the repository, not inside another folder.
4. Click **Commit changes**.
5. Go to **Settings → Pages**.
6. Under **Build and deployment**, set **Source** to **Deploy from a branch**, branch **main**, folder **/ (root)**, and click **Save**.
7. Wait a minute or two and refresh the Pages screen.

## 6. Get the public link

After deployment, the top of **Settings → Pages** shows:

`https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`

That is the link to send. All paths in the project are relative, so it works from that sub-folder-style address.
After editing files later, upload/commit them again and refresh after about a minute.

## 7. Before you send it

- Open the link on your phone and tap through everything once. Check that the song plays after the first tap.
- Read the letter out loud. If a line does not sound like you, change it. It is your draft.
- Try the hidden terminal so you know all the commands.

## Notes

- Fonts (Geist, JetBrains Mono, Newsreader) load from Google Fonts. If they cannot load, the site falls back to system fonts and still looks fine.
- Users with "reduce motion" turned on in their system settings get the same content without the animations.
- The hidden terminal only recognises the commands listed in `config.js`. It never runs anything the user types.
