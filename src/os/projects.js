import { asset } from "../utils/asset";

// The Projects folder: a folder per project, each laid out as a program's
// folder would be. Every key but `name` is optional, and a file shows only
// when its project has it.
//   exe          the app BortaOS runs it in, and that window's size
//   readme       readme.txt: what it is and what it is for
//   nfo          system.nfo: stack, architecture, technical challenges
//   source       source.url: its repository, in a new tab
//   website      website.url: the live site, in a new tab
//   screenshots  file names in public/media/projects/<id>/
//
// The ids stay project-1 to project-4: the projects easter egg counts them.

const SOON = (name) => `${name}\n\nBruno is still writing this one.`;

// Paragraphs are one line each: the text window wraps them.
const BORTA_README = `borta.eu

Well, this is a bit weird.

You are reading a file about my portfolio,
inside a computer I made for my portfolio,
inside my portfolio.

Anyway...

This is my room. My actual room. Well, a
3D version of it. The real one is probably
a little bit messier at the moment.

I wanted to make a portfolio where you
could get to know me a little bit while
looking at the things I made. And I think
you can learn quite a lot about someone
just by looking around their room.

What books do they have? What do they
listen to? What do they keep on their
desk? What do they have on their walls?

So I made my room.

And then I had a computer sitting on the
desk. And it would be quite disappointing
if you clicked on a computer and couldn't
actually use it, wouldn't it?

So I made an operating system too.

And clearly things got a little bit out of hand.

There are four chapters, a bunch of things
to interact with and some easter eggs
hidden around the room. Some of them are
quite obvious. Some of them I would be
very surprised if you found by accident.

A few things I would recommend doing:

- Turn the lights off.
- Put some music on.
- Play a game.
- Mess around with this computer. You
  can't really break anything. I think.
- Come back in December.

If you are curious about how any of this
works, there is a system.nfo in this
folder. I had quite a lot to say about it.

Oh, and borta.exe doesn't work.

You are already running it.`;

// The window fits about 46 characters a line: the bars are 44.
const BORTA_NFO = `
============================================
  Dragoncraft Versus - system information
============================================

--[ STACK ]---------------------------------
- TypeScript, React 18, Vite, motion
- Node, WebSockets (ws)
- Web Audio API
- Vitest
- Cloudflare Pages for the website, Fly for the server

--[ ARCHITECTURE ]--------------------------
- A monorepo with five packages: engine, ai, protocol, web and server.
- The engine is the whole game. It knows nothing about React, the browser, the server or who is playing it. Give it a game and an action and it gives you a new game. I can play an entire match without drawing a single pixel.
- The same engine runs in three places: on your phone when you play against the machine, inside the machine's head when it is considering what to do (more about that later), and on the server when you play against a friend.
- The protocol is shared between the website, the server and the bots I use to try to break the server.
- There is no Math.random in the engine. Even the order in which you take the tokens out of the bag comes from a seed. Give me the seed and everything both players did and I can reproduce the entire match, including all the things that were supposed to be random. Thanks Slay the Spire for giving me the idea.

--[ TECHNICAL CHALLENGES ]------------------
- Making a physical game digital. This is quite interesting because when I started I was thinking about how to reproduce the experience of playing the physical game. And then I started thinking about what I could do BETTER than the physical game. If you have a card in your hand and the pattern is already on the board, why wouldn't I tell you? If you are holding a token and there is a place on the board that would complete one of your cards, why wouldn't I show you? How many breads are still in the bag? Well, tap the bag. Of course, part of being good at the physical game is being able to see all of that by yourself, so you can turn the hints off. I like having the choice.
- Teaching a computer how to play a board game. Oh boy. There are only 19 spaces on the board. How complicated can it be? A potion alone can give you more than 170 possible swaps. And that can be ONE decision of ONE turn. A bread gives you another token, which can be another bread, a plant can activate another plant, and so on. So when the machine is deciding where to put a token, it would be quite nice if it knew what it could do AFTER putting it there.
  - First of all, it can't cheat. I have the entire game in memory, including your cards, the order of the tokens in the bag and the cards you are going to draw. It would be very easy to make a ridiculously good opponent with that information. The machine receives the same information a player would receive. To play a possible future, it has to make up the parts of the game it doesn't know, using the cards and tokens that are still unaccounted for. Hard does that three times and averages the results. Sometimes it makes a very good move against a hand you don't have. Well, so can you.
  - Medium tries the possible actions, evaluates the board they leave behind and takes into consideration how much it is helping you too. Hard tries to play the rest of the turn. It keeps the eight most promising sequences of actions, plays a little further on each of them, keeps the best eight again and so on (beam search). Otherwise I would probably still be waiting for it to finish its first turn.
  - How hard should Hard be? I made the machine play against Medium and started changing how many possibilities it could explore and how many times it could guess the hidden information. Going from 4 possibilities and 2 guesses to 8 and 3 took its average score from 25.8 to 28.8. Going to 16 and 4 gave me another 1.4 points, but the worst decision took 248 ms. The AI runs on the main thread. A quarter of a second in which your phone can't do anything so the machine can beat you by another point and a half? Nah. With 8 and 3 it took around 9 ms per decision, 81 ms at worst in those tests.
  - Making Easy was surprisingly interesting. The first Easy just picked a random legal action. It was terrible. It would score around 3 points against Medium's 14. There is very little satisfaction in beating someone who doesn't seem to be playing the game at all. So now Easy knows how to play exactly like Medium, but has a 45% chance of ignoring its own idea at each decision. A turn has around five decisions, so it actually manages to follow the whole plan about 5% of the time. You can see it building something and then completely screwing it up. It scores around 9 now. I don't let it forget to score a finished card though, that just looks like a bug.
- The most expensive thing in the AI was looking at the board. Each recipe is a pattern of three tokens. To see if you completed one I can rotate the pattern six times and try each rotation on each of the 19 spaces of the board. Quite simple. And quite fast too, when YOU are playing.
  - To estimate what a single board offers the other player, Hard can do around 13,000 cell checks. And it has dozens of boards to look at before deciding what to do. I was creating coordinate objects, adding hex coordinates, converting them to strings ("q,r") and looking them up in a map over and over again.
  - The funny thing is that I already know every possible place every card can be completed before you even start playing. The board doesn't change its shape, neither do the cards. So I calculate all of that once. For the AI the board becomes 19 small integers and checking a cell becomes an array access and a bitwise AND.
  - I kept the original implementation in the engine because it is much easier to understand, and I have tests that make sure both implementations agree. I quite like this solution.
- Playing a game that already happened. In the beginning, when the machine played, you would have a board, wait a little bit and have a completely different board. What the hell happened? React was doing exactly what I asked it to do, rendering the current state of the game. The problem is that I wanted to see all the states in between.
  - Every action in the game leaves an entry in a log. So the difference between the log you saw and the one you just received is basically a script of what I have to animate. I reconstruct the board after each of those events and play them one by one. While you are watching a dragon move a token, the game might already be several actions ahead of you.
  - The tokens also need an identity. Two breads are exactly the same thing as far as the rules are concerned, but if one of them moves across the board I need to know WHICH bread moved. And if you undo a move, I need to know how to play it backwards too.
- Playing in silence is terrible. When you play a physical board game in silence it is actually not that silent. You are talking to your friend, picking things up, putting them down, shuffling cards, moving pieces around. The first version of this game was completely silent and it felt so weird. You can use emotes when playing online, but it is not the same.
  - I started making sounds with the Web Audio API, a few oscillators and some noise, so I could hear the game while I was building it. The game asks for a sound by what happened (draw, place, stack, score, etc.) and I can replace those little synthesized sounds with recorded ones individually. There can be several recordings of the same action, and even versions of the same sound in different pitches, so a sequence of actions can go up in pitch without getting any shorter.
- Playing against a friend. You create a room, give your friend a six digit PIN and play. That's pretty much everything you need to know as a player. Unfortunately I needed to know a little bit more than that.
  - Whose board is the right one? The server's. Both phones receive their own version of the game, without the information they are not supposed to have. Every move says which version of the game you were looking at when you made it. If the game has already changed, the server refuses the move.
  - What if you make a move, the server receives it and your wifi dies before you receive the answer? Did you play or didn't you? If I send the move again I might play twice. If I don't, I might never play at all. The messages are numbered, so I can send the same one again and the server knows whether it already dealt with it.
  - What if you close the browser? Your phone keeps a token that identifies your seat in the room. When you come back you can sit there again.
  - What if the server dies? Remember the seed and the actions? Each room has a file with those. The server writes the move before telling anyone it happened, and when it starts again it plays the matches back to get to where everybody was. Having a deterministic engine turned out to be quite handy.
  - What if your friend goes to make a sandwich in the middle of the game? In a physical game I can look at him. Here you have 3 minutes. In the last 30 seconds a fuse starts burning around the board, you can hear it, and in the last 10 you can hear a heartbeat too. When the time is over the game finishes your turn for you. Thanks Hearthstone for the idea.
- How do I test all of that? I would have to be playing on two phones, turning the wifi on and off, refreshing the page, killing the server at very specific moments and somehow remembering exactly what I did when something went wrong. So I made a chaos harness.
  - Two bots play a whole match against each other through the server. Meanwhile I disconnect them, reload them, delay messages, deliver them twice, deliver them in the wrong order, kill the server while it is writing a move, start it again and sometimes kill it AGAIN while it is starting.
  - After every message I check what each player thinks the game is against what the server says that player should be seeing.
  - Time is fake. If the next interesting thing is a timeout in 3 minutes I just move the clock 3 minutes ahead. And all the chaos comes from a seed too, so when something breaks I get the command to reproduce that exact disaster.
  - In one of those runs I played 4,000 matches, 1,000 of each game mode. 892 times the server died after writing a move but before answering the player. 380 times it died while trying to come back to life. All 4,000 matches finished, both players agreed with the server and every single match could be replayed byte for byte. Yay!
- Two plants. A plant can activate a neighbouring token. That token can be another plant. Now imagine two plants next to each other and absolutely nothing else around them. The first plant activates the second one. The second plant activates the first one. The first plant activates the second one...
  - This bug survived for months. I already had tests making the machine play entire games against itself at different difficulties. Easy against Medium, Medium against Hard, etc. What I didn't have was Medium against Medium. Apparently Medium is particularly good at creating this very specific situation when it is playing both sides of the board.
  - The fix? A plant remembers which plants have already been activated in that chain. Finding the bug was considerably more complicated than fixing it.`;

const DRAGONCRAFT_README = `Dragoncraft Versus

My girlfriend loves a board game called
Flamecraft Duals. And so do I.

Unfortunately, one of the requirements
for playing a physical board game is
being physically in the same place.

We don't see each other as often as we'd
like to, so I had an idea. What if I made a digital version of it so we could play together whenever we wanted?

So I did.

Turns out she really likes playing the
BOARD game.

Fair enough. So do I.

But now I can also play it with people
who live hundreds or thousands of
kilometres away from me. And whenever
none of them feel like playing, I have
three little artificial intelligences
that have absolutely no say in the
matter.

Anyway...

Dragoncraft Versus is my digital take
on Flamecraft Duals, with its own theme,
names and identity.

The dragons are hungry. You have a bag
full of food and a handful of recipes.

Your job is to feed them. Pretty simple, right?

Let's say one of your recipes asks for
bread, bread and meat, in a straight line.
The two breads are already next to each
other on the board. All you need is a
piece of meat at either end.

You reach into the bag.
It's a plant.

Well, sh*t.

But a plant can activate a neighbouring
token. And what does a bread do? It lets
you draw another token from the bag.

So you put the plant next to one of the
breads, activate it and reach into the
bag again.

It's another bread.

You see where this is going...

Now, the interesting part is that you
and your opponent share the same board.
That very clever move you just spent two
minutes thinking about might have
completed three of their recipes too.

And you have absolutely no idea what
they have in their hand.

--[ HOW TO PLAY ]---------------------------

You can play against the machine, against
a friend online or by yourself in Solo.

If you are playing against the machine:

- Easy knows how to play. Sometimes.
- Medium is a decent opponent.
- Hard is an a**hole.

If you are playing against a friend,
create a room and send them the six-digit
PIN. That's it. No accounts, no passwords,
nothing to install, no questions asked.

There are four game modes: Standard,
Gourmet, Cauldron and Gourmet Cauldron. I would start with Standard.

I designed the game to be played on a
phone, so if you are reading this on a
computer, give it a try on your phone too or here in this virtual computer.

--[ A LITTLE SECRET ]-----------------------

The machine doesn't know what cards you
have. It doesn't know what token it is
going to draw either.

If you are wondering how the hell it
manages to play without knowing any of
that, have a look at system.nfo.

One thing I didn't expect when I started
making a digital version of a board game
was how much it would make me appreciate
the little things about playing the
physical one.

The sound of the pieces, picking a token
out of a bag without looking, watching
the other person think, the conversation
in between turns...

I tried to bring some of that into the
game.

I still prefer playing it at a table
though.

But if the person you'd like to play
with is a little too far away to sit
across from you, Dragoncraft.exe is
right here in this folder.

Or open website.url and play it in your actual browser, outside of fake computers. Just keep in mind that I designer this game to be played on a phone.

Have fun :)`;

const DRAGONCRAFT_NFO = `============================================
  Dragoncraft Versus - system information
============================================

--[ STACK ]---------------------------------
- TypeScript, React 18, Vite, motion
- Node, WebSockets (ws), Web Audio API
- Vitest
- Cloudflare Pages for the website, Fly for the server

--[ ARCHITECTURE ]--------------------------
- A monorepo with five packages: engine, ai, protocol, web and server. The website, the server and the bots I use to try to break the server all speak the same protocol.
- The engine is the whole game. Give it a game and an action and it gives you a new game, leaving the old one alone. I can play an entire match without drawing a single pixel.
- That same engine runs on your phone when you play against the machine, inside the machine's head when it is considering what to do, and on the server when you play against a friend.
- There is no Math.random in the engine. Even the order in which you take the tokens out of the bag comes from a seed. Give me the seed and everything both players did and I can reproduce the entire match, including all the things that were supposed to be random. Thanks Slay the Spire for giving me the idea.

--[ CHALLENGES ]----------------------------
- Making a physical game digital. When I started I was thinking about how to reproduce the experience of playing the physical game. And then I started thinking about what I could do BETTER. If the pattern on a card in your hand is already on the board, why wouldn't I tell you? If you are holding a token and there is a place that would complete one of your cards, why wouldn't I show you? How many breads are still in the bag? Well, tap the bag. Of course, part of being good at the physical game is being able to see all of that by yourself, so you can turn the hints off.
  - One thing I completely underestimated was the sound. The first version was silent and it was terrible. Playing a board game in silence with a friend is actually quite noisy. You are shuffling cards, picking things up, putting them down, talking to your friend and all. Here you can send an emote, but it's not quite the same...
  - I started with a few oscillators and some noise in the Web Audio API. The game asks for a sound by what happened (draw, place, stack, score, etc.), so I could replace those little sounds with recordings one by one. The same action can have several takes, and I even have versions of the same recording in different pitches so a sequence of sounds can go up in pitch without getting any shorter.

- Teaching a computer how to play a board game. There are only 19 spaces on the board. How complicated can it be? Well, a potion alone can give you more than 170 possible swaps. And that can be ONE decision of ONE turn. A bread gives you another token, which can be another bread, a plant can activate another plant and so on. It would be quite nice if the machine knew what it could do AFTER putting the token there.
  - First of all, it can't cheat. I have your cards, the order of the tokens in the bag and the cards you are going to draw, all in memory. The machine only gets what a player would see. To try a move it has to make up the parts of the game it doesn't know, using the cards and tokens still unaccounted for. Hard does that three times and averages the results. Sometimes it makes a very good move against a hand you don't have. Well, so do I.
  - Medium tries moves and evaluates the board they leave behind, including how much it is helping you. Hard tries to play the rest of the turn. It keeps the eight most promising sequences of actions, plays a little further on each of them, keeps the best eight again and so on (beam search).
  - Where was it spending most of its time? Looking at the board. A recipe is a pattern of three tokens. I rotate it six ways and try each rotation on each of the 19 spaces. Quite fast when YOU are playing. Hard can do around 13,000 cell checks just to estimate what ONE board offers you. And it has dozens of boards to look at. I was adding hex coordinates, creating objects, converting the coordinates to strings ("q,r") and looking them up over and over again.
  - The funny thing is that I know every possible place every card can be completed before you even start playing. Neither the board nor the cards change shape. So I calculate all of that once. For the AI the board becomes 19 small integers and checking a cell becomes an array access and a bitwise AND. I kept the original implementation in the engine because it is much easier to understand, and I have tests that make sure the two agree.
  - Why eight sequences and three guesses? I made Hard play 20 games against Medium. Going from 4 and 2 to 8 and 3 took its average score from 25.8 to 28.8. Going to 16 and 4 bought me another 1.4 points, but the worst decision took 248 ms. The AI runs on the main thread. A quarter of a second in which your phone can't do anything so the machine can beat you by another point and a half? Nah. With 8 and 3 it took around 9 ms per decision, 81 ms at worst in those tests.
  - Making Easy was surprisingly interesting. The first Easy just picked a random legal action. It scored around 3 points against Medium's 14. There is very little satisfaction in beating someone who doesn't seem to be playing the game at all. So now Easy knows how to play exactly like Medium, but has a 45% chance of ignoring its own idea at each decision. In five of those decisions it has about a 5% chance of sticking to the plan all the way through. You can see it building something and then completely screwing it up. It scores around 9 now. I don't let it forget to score a finished card though, that just looks like a bug.

- Playing a game that already happened. In the beginning, when the machine played, you would have a board, wait a little bit and have a completely different board. What the hell happened? React was doing exactly what I asked it to do, rendering the current state of the game. I wanted to see all the states in between.
  - The game already had a log. The difference between the log you saw and the one you just received is basically a script of what I have to animate. I reconstruct the board after each event and play them one by one. While you are watching a token move, the game might already be several actions ahead of you.
  - Two breads are exactly the same thing as far as the rules are concerned, but if one of them moves across the board I need to know WHICH bread moved. So the tokens get an identity that follows them around the board. And if you undo a move I have to play the whole thing backwards too.

- Playing against a friend. You create a room, give your friend a six digit PIN and play. That's pretty much everything you need to know as a player. Unfortunately I needed to know a little bit more than that.
  - Whose board is the right one? The server's. Each phone gets its own view of the game. A move says which version of the game you were looking at when you made it. If the game has already changed, the server refuses the move.
  - What if you make a move and your wifi dies before you receive the answer? Did you play or didn't you? If I send the move again I might play twice. If I don't, I might never play at all. The messages are numbered, so I can send the same one again and the server knows whether it already dealt with it. Even if you close the browser, your phone keeps a token that brings you back to your seat.
  - What if the server dies? Remember the seed and the actions? Each room has a file with those. The server writes the move before telling anyone it happened, and when it starts again it plays the matches back to get to where everybody was.
  - What if your friend goes to make a sandwich in the middle of the game? At a real table I can give him a look. Here you have 3 minutes. In the last 30 seconds a fuse starts burning around the board, hissing, with a heartbeat for the last 10. When time is up the game finishes your turn for you. Thanks Hearthstone for the idea.

- How do I test all of that? I would have to be playing on two phones, turning the wifi on and off, refreshing the page, killing the server at very specific moments and somehow remembering exactly what I did when something went wrong. So I made a chaos harness.
  - Two bots play a whole match through the server. Meanwhile I disconnect them, reload them, delay messages, deliver them twice, deliver them in the wrong order, kill the server while it is writing a move, start it again and sometimes kill it AGAIN while it is starting. After every message I check what each player thinks the game is against what the server says that player should be seeing.
  - Time is fake. If the next interesting thing is a timeout in 3 minutes I just move the clock 3 minutes ahead. And all the chaos comes from a seed too, so when something breaks I get the command to reproduce that exact disaster.
  - In one run I played 4,000 matches, 1,000 of each mode. 892 times the server died after writing a move but before answering the player. 380 times it died while trying to come back to life. All 4,000 matches finished, nobody got out of sync and every single match could be replayed byte for byte. Yay!
  - And you know what managed to break the game for months? Two plants. A plant can activate a neighbouring token. Now put two plants next to each other with absolutely nothing else around them. The first plant activates the second one. The second plant activates the first one. The first plant activates the second one...
  - I already had tests playing Easy against Medium, Medium against Hard, etc. What I didn't have was Medium against Medium. Apparently Medium is particularly good at creating this very specific situation when it plays both sides of the board. The fix? Keep track of which plants have already been activated in that chain. Finding the bug was considerably more complicated than fixing it.`;

const PROJECTS = [
  {
    id: "project-1",
    name: "Dragoncraft",
    exe: { name: "Dragoncraft.exe", icon: "dragon", app: "dragoncraft" },
    readme: DRAGONCRAFT_README,
    nfo: DRAGONCRAFT_NFO,
    // Its repository is private: no source.url.
    website: "https://dragoncraft.pages.dev/",
    screenshots: ["title.jpg", "menu.jpg", "game.jpg"],
  },
  {
    id: "project-2",
    name: "Cursegram",
    readme: SOON("Cursegram"),
    nfo: SOON("Cursegram - system information"),
  },
  {
    id: "project-3",
    name: "CV Tailor",
    readme: SOON("CV Tailor"),
    nfo: SOON("CV Tailor - system information"),
  },
  {
    id: "project-4",
    name: "borta.eu",
    exe: {
      name: "borta.exe",
      icon: "computer",
      app: "error",
      message:
        "BortaOS 3.11 is already running.\n\nYou can't run the system inside itself.",
      size: { w: 440, h: 210 },
    },
    readme: BORTA_README,
    nfo: BORTA_NFO,
    source: "https://github.com/brunoborta/portfolio-room",
    screenshots: ["room.jpg", "cristo.jpg", "borta-exe.jpg"],
  },
];

const TEXT_SIZE = { w: 540, h: 400 };
// Screenshots keep more pixels and colors than the photos (80 px, 10
// shades), so what is on them can be read.
const SHOT_PIXELS = { side: 240, shades: 16 };
const FOLDER_SIZE = { w: 480, h: 372 };

const link = (id, name, url) => ({
  id,
  name,
  icon: "link",
  type: "url",
  url,
});

// A project's files, its folder first, each with a stable id.
function filesOf(project, exeWindow) {
  const { id } = project;
  const shots = (project.screenshots ?? []).map((file, i) => ({
    id: `${id}-shot-${i + 1}`,
    name: file,
    icon: "image",
    type: "image",
    app: "image",
    src: asset(`/media/projects/${id}/${file}`),
    size: { w: 420, h: 340 },
    pixels: SHOT_PIXELS,
  }));
  const files = [
    project.exe && {
      id: `${id}-exe`,
      type: "app",
      // An exe with a size of its own (borta.exe's error) has its own window.
      ...(project.exe.size ? {} : exeWindow),
      ...project.exe,
    },
    project.readme && {
      id: `${id}-readme`,
      name: "readme.txt",
      icon: "text",
      type: "txt",
      app: "text",
      content: project.readme,
      size: TEXT_SIZE,
    },
    project.nfo && {
      id: `${id}-nfo`,
      name: "system.nfo",
      icon: "nfo",
      type: "txt",
      app: "text",
      content: project.nfo,
      size: TEXT_SIZE,
    },
    project.source && link(`${id}-source`, "source.url", project.source),
    project.website && link(`${id}-website`, "website.url", project.website),
    shots.length > 0 && {
      id: `${id}-screenshots`,
      name: "screenshots",
      icon: "folder",
      type: "folder",
      app: "folder",
      children: shots.map((s) => s.id),
      size: FOLDER_SIZE,
    },
  ].filter(Boolean);
  const folder = {
    id,
    name: project.name,
    icon: "folder",
    type: "folder",
    app: "folder",
    children: files.map((f) => f.id),
    size: FOLDER_SIZE,
  };
  return [folder, ...files, ...shots];
}

// Every project's folder and files: `folders` go in the Projects folder,
// `files` hold both and what is inside them. `exeWindow` is the window an
// .exe opens in, its size and where (`at`), as the desktop's own copy of it
// does.
export function projectFiles(exeWindow) {
  const files = PROJECTS.flatMap((project) => filesOf(project, exeWindow));
  const folders = PROJECTS.map((p) => p.id);
  return { folders, files };
}
