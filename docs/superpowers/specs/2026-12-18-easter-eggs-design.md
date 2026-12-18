# Easter eggs — design

Bruno's idea: whoever plays with the room collects easter eggs. Each one found
pops a Steam-like achievement in the bottom-right corner with a chime, and a
counter ("Easter Eggs: 3/12") sits in a corner of the room view, like the old
"psst" hint did.

## Decided with Bruno

- Achievement card: picture on the left; on the right a column of two rows,
  space-between: "Achievement Unlocked!" on top, the egg's name below.
- Every name is a song (Bruno may rename them later).
- Progress is kept in localStorage; each egg counts once.
- Pictures: pixel-art icons for now, in BortaOS's icon style; Bruno may swap
  them for photos.

| id | Found when | Song |
|---|---|---|
| purifier | the air purifier is clicked | Smoke on the Water — Deep Purple |
| chair | the chair spins | You Spin Me Round — Dead or Alive |
| dark | dark mode is turned on | Paint It Black — The Rolling Stones |
| chapters | chapters 1, 2, 3 and 4 have all been seen | Links 2 3 4 — Rammstein |
| record | the record player starts playing | Play That Funky Music — Wild Cherry |
| bin | the room's bin opens its lid (new) | Open Your Heart — Madonna |
| dragon | dragoncraft.exe is opened | Puff, the Magic Dragon — Peter, Paul and Mary |
| trash | something goes into BortaOS's Trash | Bye Bye Bye — NSYNC |
| hidden | a hidden file is opened (new) | Hide and Seek — Imogen Heap |
| projects | every project has been opened | Workin' Day and Night — Michael Jackson |
| snake | the snake scores more than 30 | Hungry Like the Wolf — Duran Duran |
| email | the contact form sends | Please Mr. Postman — The Marvelettes |

Chapters: 1 = the My Work Vault card shows; 2 = the camera goes to the desk;
3 = the camera goes to the Cristo; 4 = contact-me.exe opens. Sending an
email is its own egg.

| playlist | every song in playlist.xls matched to its artist | The Final Countdown — Europe |

## The playlist (added later)

A hidden spreadsheet, playlist.xls, in a new Documents folder (with a decoy,
passwords.txt). It lists the song of every egg found so far; beside each, a
dropdown with all twelve artists, alphabetical. Nothing says whether a pick
is right. Every pick is kept in localStorage; matching all twelve finds the
thirteenth egg. The counter reads x/13.

## New things to build

- The room's bin: clicking it lifts the lid (a pedal bin), which falls back.
- Hidden files: right-clicking a folder shows a "Show hidden files" checkbox.
  With it on, hidden files show on the desktop and in folders. Two hidden
  placeholders in Photos, a poem and an enigmatic photo, for Bruno to fill.

## My calls

- One zustand store (`src/eggs/`), persisted with zustand's own `persist`
  middleware: no new dependency. Store-driven eggs (theme, camera view,
  vault card, BortaOS windows and trash) are found by subscribing to those
  stores in one place; click-driven ones (purifier, chair, record player,
  bin, snake, email) call `find(id)` where they happen.
- Achievements queue: one shows at a time, about 4s each.
- Chime: two short notes made with Web Audio, no sound file.
- Counter: bottom-left, only in the room view after the entrance.
