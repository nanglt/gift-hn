// Mã hóa nội dung trong js/config.js bằng mật khẩu, ghi ra js/secret.js.
// Dùng:  node tools/encrypt.mjs <mật-khẩu>
// js/config.js (bản gốc, có nội dung thư) KHÔNG được đưa lên GitHub — đã có trong .gitignore.
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";
import vm from "node:vm";

const ITERATIONS = 300000;
const root = new URL("..", import.meta.url);
const password = process.argv[2];
if (!password) {
  console.error("Thiếu mật khẩu. Dùng: node tools/encrypt.mjs <mật-khẩu>");
  process.exit(1);
}

const src = readFileSync(new URL("js/config.js", root), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(src, sandbox);
const config = sandbox.window.GIFT_CONFIG;
if (!config) throw new Error("js/config.js không có window.GIFT_CONFIG");

const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey(
  { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
  base,
  { name: "AES-GCM", length: 256 },
  false,
  ["encrypt"]
);
const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(config)));

const b64 = (buf) => Buffer.from(buf).toString("base64");
const out = `// File này được tạo tự động bởi tools/encrypt.mjs — đừng sửa tay.
window.GIFT_SECRET = ${JSON.stringify({ v: 1, iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(data) }, null, 2)};
`;
writeFileSync(new URL("js/secret.js", root), out);
console.log("Đã mã hóa js/config.js → js/secret.js");
