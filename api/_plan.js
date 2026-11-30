import fs from "node:fs";
import path from "node:path";
import { PLAN as CUSTOM } from "../config/plan.js";

let example = null;

// Your own plan in config/plan.js wins. Without one, the example plan is used.
export function getPlan() {
  if (CUSTOM) return CUSTOM;
  example ||= JSON.parse(fs.readFileSync(path.join(process.cwd(), "plan.example.json"), "utf8"));
  return example;
}
