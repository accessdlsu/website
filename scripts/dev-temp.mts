import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const temp = resolve(import.meta.dirname, "../.wrangler/tmp");
mkdirSync(temp, { recursive: true });
process.env.TEMP = temp;
process.env.TMP = temp;
process.env.TMPDIR = temp;
