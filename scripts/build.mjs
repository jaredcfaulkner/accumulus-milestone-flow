// Bundles the app with esbuild into dist/. Pass --serve for a local dev server.
import * as esbuild from "esbuild";
import { cpSync, mkdirSync } from "node:fs";

const serve = process.argv.includes("--serve");
mkdirSync("dist", { recursive: true });
cpSync("index.html", "dist/index.html");

const options = {
  entryPoints: ["src/main.tsx"],
  bundle: true,
  outdir: "dist",
  entryNames: "app",
  minify: !serve,
  sourcemap: serve,
  target: "es2020",
  jsx: "automatic",
  loader: { ".css": "css" },
  define: { "process.env.NODE_ENV": serve ? '"development"' : '"production"' },
};

if (serve) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: "dist", port: 5173 });
  console.log(`Dev server running at http://localhost:${port}`);
} else {
  await esbuild.build(options);
  console.log("Built to dist/");
}
