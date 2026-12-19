import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve("out");
const basePath = (process.env.WINSCALER_BASE_PATH ?? "").replace(/\/+$/, "");
const scriptLoader =
  '<script>(function(){document.querySelectorAll("script[data-next-src]").forEach(function(s){var n=document.createElement("script");for(var i=0;i<s.attributes.length;i++){var a=s.attributes[i];if(a.name==="type"||a.name==="data-next-src")continue;n.setAttribute(a.name,a.value)}var p=s.getAttribute("data-next-src");while(p.indexOf("../")===0)p=p.slice(3);if(p.indexOf("./")===0)p=p.slice(2);n.setAttribute("src","/"+p);s.replaceWith(n)})})()</script>';

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

function stripBase(value) {
  if (basePath && (value === basePath || value.startsWith(`${basePath}/`))) {
    return value.slice(basePath.length) || "/";
  }
  return value;
}

let changed = 0;

for (const file of walk(outDir)) {
  const relative = path.relative(outDir, file);
  const dir = path.dirname(relative);
  const depth = dir === "." ? 0 : dir.split(path.sep).length;
  const prefix = depth === 0 ? "./" : "../".repeat(depth);
  const before = fs.readFileSync(file, "utf8");
  let scripts = 0;

  let after = before.replace(
    /<script([^>]*)\ssrc="([^"]+)"([^>]*)><\/script>/g,
    (match, start, value, end) => {
      const target = stripBase(value);
      if (!target.startsWith("/")) return match;
      scripts += 1;
      const attrs = `${start}${end}`.includes(" type=")
        ? `${start}${end}`
        : `${start} type="text/plain"${end}`;
      return `<script${attrs} data-next-src="${prefix}${target.replace(/^\/+/, "")}"></script>`;
    },
  );

  after = after.replace(
    /(\s(?:href|src|action|poster)=")(\/[^"]*)(")/g,
    (match, start, value, end) => {
      const target = stripBase(value);
      if (!target.startsWith("/")) return match;
      return `${start}${prefix}${target.replace(/^\/+/, "")}${end}`;
    },
  );

  if (scripts > 0) {
    if (after.includes("<script>self.__next_f")) {
      after = after.replace("<script>self.__next_f", `${scriptLoader}<script>self.__next_f`);
    } else {
      after = after.replace("</head>", `${scriptLoader}</head>`);
    }
  }

  if (after !== before) {
    fs.writeFileSync(file, after);
    changed += 1;
  }
}

console.log(`relative-links: ${changed} HTML files`);
