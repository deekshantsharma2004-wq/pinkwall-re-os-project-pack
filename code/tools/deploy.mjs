// Deploy re-os-pilot dist/ to NEW Vercel project "re-os-pilot" via MCP CLI.
// pinkwall-demo project ko bilkul nahi chhedta — ye alag project hai.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("../website/dist/", import.meta.url).pathname;

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out.sort();
}

function callTool(name, args) {
  const out = execFileSync("vercel", ["call-tool", "--name", name, "--arguments-json", JSON.stringify(args)], {
    encoding: "utf8", timeout: 180000, maxBuffer: 32 * 1024 * 1024,
  });
  return JSON.parse(out);
}

const files = [];
for (const p of walk(ROOT)) {
  const rel = relative(ROOT, p);
  const buf = readFileSync(p);
  const sha = createHash("sha1").update(buf).digest("hex");
  const res = callTool("upload_file", { xVercelDigest: sha, contentLength: buf.length, requestBody: buf.toString("base64") });
  // Response shape: {content:[{text:"{result:{urls:[...]}}"}]} — inner parse karke error check
  let ok = false;
  try {
    const inner = JSON.parse(res?.content?.[0]?.text || "{}");
    ok = !!inner.result && !inner.error && !res?.result?.isError;
  } catch { ok = false; }
  console.log(`${ok ? "UPLOADED" : "FAILED  "} ${rel} (${buf.length}b)`);
  if (!ok) { console.log(JSON.stringify(res).slice(0, 600)); process.exit(1); }
  files.push({ file: rel, sha, size: buf.length });
}

const deployArgs = {
  requestBody: {
    name: "re-os-pilot",
    target: "production",
    projectSettings: { framework: null, buildCommand: null, outputDirectory: null, installCommand: null, devCommand: null },
    files,
  },
};
const res = callTool("create_deployment", deployArgs);
console.log(JSON.stringify(res).slice(0, 3000));
