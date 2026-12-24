// Build local responsive variants once. No image service or runtime transformations.
const sharp = require("sharp");
const { mkdir, readdir, copyFile } = require("node:fs/promises");
const path = require("node:path");

module.exports = async function publicImages() {
  const root = path.resolve(__dirname, "../public");
  const out = path.join(root, "optimized");
  await mkdir(out, { recursive: true });
  async function encode(file, name, widths, quality = 82) {
    for (const width of widths) {
      await sharp(path.join(root, file))
        .rotate().resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 4 })
        .toFile(path.join(out, name + "-" + width + ".webp"));
    }
  }
  await encode("images/vmakitec-logo.jpg", "logo", [112], 91);
  await encode("vma-showcase/villa.png", "villa", [480, 768, 1024, 1400], 86);
  await encode("vma-showcase/yas-logo.jpg", "yas-logo", [128]);
  await encode("vma-showcase/yas-technician.jpg", "yas-technician", [640]);
  await encode("vma-showcase/multhazim.png", "multhazim", [512]);
  for (const entry of await readdir(path.join(root, "projects"), { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const dir = "projects/" + entry.name;
    if ((await readdir(path.join(root, dir))).includes("cover.jpg")) {
      await encode(dir + "/cover.jpg", "cover-" + entry.name, [480, 768, 1024, 1344]);
    }
  }
  for (const pkg of ["@fontsource-variable/manrope", "@fontsource/ibm-plex-mono"]) {
    await copyFile(path.resolve(__dirname, "../node_modules", pkg, "LICENSE"),
      path.join(out, pkg.split("/")[1] + "-LICENSE.txt"));
  }
};
