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

Why: a portfolio you explore instead of scroll. Every object is there for a reason, and some of them hide easter eggs. Can you find them all?

Things to try:
- turn the lights off
- open everything
- come back in December`;

const BORTA_NFO = `borta.eu - system information

STACK
- React 19, React Three Fiber 9, drei, three.js
- zustand, styled-components, GSAP, wavesurfer.js, EmailJS
- Vite, Vitest, ESLint
- Blender, for the model and the light
- GitHub Actions, GitHub Pages, Cloudflare

ARCHITECTURE
- One WebGL canvas holds the room. A camera rig flies between views, one per chapter.
- BortaOS is plain React, drawn onto the monitor and onto the phone, with a store of its own: windows, files, the trash.
- The light is baked, not computed. Scripts drive Blender to bake day, night and Christmas lightmaps into WebP images, and the browser only paints them on. The date picks the season.
- The easter eggs listen to the other stores and keep the visitor's progress in the browser.

TECHNICAL CHALLENGES
- Real light on a phone: baked lightmaps instead of real-time shadows, two times of day and two seasons over the same UVs.
- A computer inside the scene: HTML laid over the canvas, following the camera, and never hidden behind the room.
- One site for mouse and touch: the layout follows the pointer, not the screen size.
- Clean geometry for the bake: the build fixes overlapping faces before every bake.`;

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
