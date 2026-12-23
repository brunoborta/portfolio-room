import { closeSync, existsSync, openSync, readSync } from "node:fs";

const LFS_POINTER = "version https://git-lfs";

// Why the bake can't read the room's source .blend, or null if it can. A
// clone made without Git LFS holds a small text pointer in its place.
export function sourceFileError(path) {
  if (!existsSync(path)) return `The room's source file is missing: ${path}`;
  const head = Buffer.alloc(LFS_POINTER.length);
  const file = openSync(path, "r");
  readSync(file, head, 0, head.length, 0);
  closeSync(file);
  if (head.toString("utf8") === LFS_POINTER) {
    return `${path} is a Git LFS pointer, not the file: run git lfs install, then git lfs pull.`;
  }
  return null;
}
