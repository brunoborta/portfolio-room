import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sourceFileError } from "./sourceFile.mjs";

const dir = mkdtempSync(join(tmpdir(), "source-file-"));

describe("sourceFileError", () => {
  it("accepts a real .blend", () => {
    const path = join(dir, "real.blend");
    writeFileSync(path, Buffer.from("BLENDER-v502REND"));
    expect(sourceFileError(path)).toBeNull();
  });

  // A clone without Git LFS has a small text pointer where the file should be.
  it("asks for git lfs pull when the file is an LFS pointer", () => {
    const path = join(dir, "pointer.blend");
    writeFileSync(
      path,
      "version https://git-lfs.github.com/spec/v1\noid sha256:abc\nsize 3340530\n"
    );
    expect(sourceFileError(path)).toMatch(/git lfs pull/);
  });

  it("names the missing file", () => {
    const path = join(dir, "missing.blend");
    expect(sourceFileError(path)).toContain(path);
  });
});
