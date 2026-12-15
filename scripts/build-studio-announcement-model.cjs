const path = require("node:path");
const { readFile, writeFile } = require("node:fs/promises");
const { pathToFileURL } = require("node:url");

async function build() {
  const root = path.resolve(__dirname, "..");
  const dependencies = process.env.NAS_ANNOUNCEMENT_NODE_MODULES || path.join(root, "node_modules");
  const lock = JSON.parse(await readFile(path.join(root, "package-lock.json"), "utf8"));
  for (const packageName of ["next", "three"]) {
    const installed = require(path.join(dependencies, packageName, "package.json")).version;
    if (installed !== lock.packages["node_modules/" + packageName].version) throw Error("Wrong installed version of " + packageName);
  }
  const { PUBLIC_STUDIO_MODELS } = await import(pathToFileURL(path.join(root, "src/lib/anatomy-studio/public-registry.mjs")));
  const ids = ["taste-bud-cutaway", "parotid-acinus-and-duct-cutaway", "metformin-bottle", "generic-capped-inhaler", "whole-tongue", "alveolar-acinus", "human-inner-ear"];
  const assets = Object.fromEntries(ids.map(id => {
    const asset = PUBLIC_STUDIO_MODELS.find(model => model.id === id);
    if (!asset || asset.deliveryScope !== "nas-public-website" || !asset.publicationApproved) throw Error("Model is not published: " + id);
    const { label, deliveryURL, sourceSHA256, byteBudget, structures, viewProfile } = asset;
    const admitted = { id, label, deliveryURL, sourceSHA256, byteBudget, structures, viewProfile,
      deliveryScope: asset.deliveryScope, deliveryApproved: asset.deliveryApproved,
      publicationApproved: asset.publicationApproved, rights: asset.rights,
    };
    console.log(id, byteBudget, deliveryURL);
    return [id, admitted];
  }));
  const { webpack } = require(path.join(dependencies, "next/dist/compiled/webpack/webpack.js"));
  const jsonPath = path.join(root, "src/lib/studio-announcement-models.json");
  await writeFile(jsonPath, JSON.stringify(assets, null, 2) + "\n");
  const compiler = webpack({
    mode: "production",
    context: root,
    entry: "./src/lib/studio-announcement-model.mjs",
    output: {
      path: path.join(root, "public/review/b804ff1b219d3e15d2e3f38c83cbf731"),
      filename: "announcement-model.js",
      library: { type: "module" },
    },
    experiments: { outputModule: true },
    resolve: { modules: [dependencies, "node_modules"] },
    devtool: false,
    performance: false,
    optimization: { minimize: false },
  });
  compiler.run(async (error, stats) => {
    compiler.close(() => {});
    if (error || stats.hasErrors()) {
      console.error(error ?? stats.toString({ errors: true, errorDetails: true }));
      process.exitCode = 1;
    } else {
      try {
        const terser = require(path.join(dependencies, "next/dist/compiled/terser"));
        const filename = path.join(compiler.options.output.path, "announcement-model.js");
        const minified = await terser.minify(await readFile(filename, "utf8"), {
          module: true, format: { comments: /@license|@preserve|^!/i },
        });
        if (!minified.code) throw Error("The viewer bundle is empty");
        await writeFile(filename, minified.code + "\n");
        console.log("Built announcement-model.js", minified.code.length);
      } catch (error) {
        console.error(error);
        process.exitCode = 1;
      }
    }
  });
}
build().catch(error => { console.error(error); process.exitCode = 1; });
