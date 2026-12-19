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

My portfolio, and the room you are standing in.

It is a 3D model of my actual room. The camera takes you through it in four chapters, and the computer on the desk runs BortaOS 3.11: the system you are using right now.

Why: a portfolio you explore. Every object is there for a reason, and some of them hide easter eggs. Can you find them all?

Things to try:
- turn the lights off
- open everything
- come back in December`;

// The window fits about 46 characters a line: the bars are 44.
const BORTA_NFO = `============================================
  borta.eu - system information
============================================

--[ STACK ]---------------------------------
- React 19, React Three Fiber 9, drei, three.js
- zustand, styled-components, GSAP, wavesurfer.js, EmailJS
- Vite, Vitest, ESLint
- Blender, for the model and the light
- GitHub Actions & Pages, Cloudflare

--[ ARCHITECTURE ]--------------------------
- Everything runs in the browser. No server, no database, no accounts: the site is a folder of static files on GitHub Pages, behind Cloudflare. Nothing to keep alive, nothing to scale, and it costs nothing to run. The only thing that leaves the page is the contact form, sent through EmailJS.
- One WebGL canvas holds the room. A camera rig flies between views, one per chapter.
- BortaOS is plain React, drawn onto the monitor and onto the phone, with a store of its own: windows, files, the trash.
- The state lives in small zustand stores, one per concern: the camera, BortaOS, the intro, the easter eggs. No feature knows about the eggs: a watcher listens to the other stores and decides what counts as found, so a new egg never touches the code it hides in.
- Your progress stays with you. The eggs you found and your answers are saved in localStorage, through zustand's persist: no login, nothing sent anywhere. What you do in BortaOS is for the visit only: a reload brings the system back as it was.
- The light is baked, not computed. I bake from Blender the day, night and Christmas lightmaps into WebP images, and the browser only paints them on. The date picks the season.

--[ LOADING ]-------------------------------
- The room opens as soon as its code, models and light are in. Everything else waits.
- Only the current season is downloaded: at Christmas the aquarium and the normal lightmaps are never fetched, and the rest of the year the tree isn't.
- The materials are unlit: the GPU paints the baked light, it doesn't compute any.
- The song waits for the room, then streams in the background. Its waveform is worked out ahead of time, so it plays before it has fully arrived. It is mono at 48 kbps. The fact that the recording is old also helps: it has almost no treble to store.
- Every picture and video is cut to the size it is seen at: the monitor's video is 640 px wide, the gramophone's picture 400 px.

--[ TECHNICAL CHALLENGES ]------------------
- Real light on a phone. A dozen real-time lights with shadows would melt a phone, so the light is baked: Blender's Cycles path-traces the room once and stores only the light, no color, in a second UV map, one texture per model. Day and night share those UVs, and a custom shader crossfades between them, which is why the lights fade instead of snapping. An 8-bit texture clips the lamps' hotspots, so the bake halves the light and the shader doubles it back. The colors live in code, so repainting a wall needs no rebake. Christmas is a second set over the same UVs, and each set is less than 1 MB.
- Everything the bake can't see. Baked light is frozen in place, so anything that moves can't use it: the clock's hands (they follow your own time) and the gramophone's crank get flat colors, dimmed by the same night value as the rest of the room. The Christmas bulbs twinkle out of step with each other: each bulb's phase hides in its vertex color, and the shader pulses only their glow, never the baked light. Before I baked everything, I had live lights. The website was cool with it, but not that beautiful: the GPU recalculate the light every frame. To make a 60fps, the light try to approximate using shadow maps, which cause the shadow to be a bit sawed. Baking, the gpu doesn't need to do anything in runtime, so the calculation is not approximated, and the shadows are more beautiful. The shadow doesn't change when I spin the chair or the gramophone's crank, but it's the price... 
- A computer inside the scene. BortaOS is real DOM, not a texture: it is laid onto the monitor's quad with a CSS 3D transform that follows the camera, and that breaks everything a browser assumes. The pointer arrives in screen pixels and has to be divided by the monitor's on-screen scale before any drag makes sense. Focusing a text field made the browser scroll its hidden containers to "show" it, throwing the whole screen off the monitor, so they are pinned back on every scroll. The screen must take your clicks without stealing the room's, and the keyboard can't reach it until you sit down at it. This was quite tricky to make, but the result is good.
- An operating system from scratch, and it isn't a canvas. BortaOS is plain HTML rendered by React: a 1024 x 496 px desktop laid onto the monitor with a CSS 3D transform (a matrix3d the browser recomputes as the camera moves). Being DOM is the whole point: the text is real text, the editor is a real textarea with your real keyboard, the files are buttons you can tab to, and the Dragoncraft window runs my actual game in an iframe. On a canvas I would have had to write all of that by hand.
  - The system is data. The files are a static tree: an id, a type, the app that opens it, its children. Everything you change lives in one zustand store, as layers over that tree: where each file was moved, where each icon sits, what is in the trash, what you rewrote, whether hidden files show. The tree itself never changes, so a reload is a clean reinstall.
  - The window manager is that store too. A window is { x, y, w, h, z }: focus is the highest z, a new window opens 24 px below and right of the last one and is clamped inside the screen, and a file that is already open comes to the front instead of opening twice. Each file names its app (text, folder, image, spreadsheet, snake, game, error) and a single component picks it.
  - Drag and drop is written from scratch on pointer events. A 3 px threshold tells a drag from a click, and the click that ends a drag is swallowed. What you drop on is found with elementFromPoint and the nearest [data-drop]: a folder takes the file, the trash deletes it, the desktop places it. Iframes would swallow the pointer mid-drag, so they stop listening while you drag. On a phone, holding a finger opens the right-click menu, since iOS has no contextmenu event for it.
  - The icons are 16 x 16 pixel art, drawn as SVG rects with crisp edges, so they stay sharp at any scale, even in perspective.
  - The same store runs on the phone, where the topmost window is the app on screen and Back closes it. One system, two shells.
- One site for mouse and touch. Instead of going for media queries everywhere, the site asks what you point with. With a mouse you get a custom cursor and the monitor. With a finger the monitor is too small, so chapter 3 is the phone on the desk: its home screen is drawn at the size of your real screen, then projected every frame onto the 3D phone's four corners with a matrix3d (drei's own 3D mode misplaces it in iOS Safari). When you tap it, the app opens exactly where its icons were. Why? Well, why not?
- A camera that frames, not just flies. Only the room's view is placed by hand. Every other view is worked out from the scene itself: the screen's plane and corners say where to stand so it fills your window, at any aspect ratio. Every move starts from wherever the camera is, so changing your mind mid-flight never jumps.
- Blender, from zero. The whole modeling in Blender was a new thing to me, and a bake is merciless with geometry: every model needs a second UV map with no overlaps, and two faces in the same place bake black (the curtain rod did). So the bake scene is built by a script (baking by hand means re-unwrapping, re-placing the lamps and re-exporting every model each time, a pain in the a**): now I can import the models, fix them, add the lamps, the sconce and the tree, bake, and write the models back, checking that every node name still matches the React components that draw them. Yay!`;

const PROJECTS = [
  {
    id: "project-1",
    name: "Dragoncraft",
    exe: { name: "Dragoncraft.exe", icon: "dragon", app: "dragoncraft" },
    readme: SOON("Dragoncraft"),
    nfo: SOON("Dragoncraft - system information"),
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
  },
];

const TEXT_SIZE = { w: 540, h: 400 };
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
