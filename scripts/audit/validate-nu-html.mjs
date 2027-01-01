import fs from "node:fs";
import path from "node:path";

const files = ["classifications.html","details.html","admin.html","edit-item.html","en/classifications.html","en/details.html","en/admin.html","en/edit-item.html","pl/classifications.html","pl/details.html","pl/admin.html","pl/edit-item.html"];
const results = [];
for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  const form = new FormData();
  form.append("file", new Blob([source], { type: "text/html; charset=utf-8" }), path.basename(file));
  const response = await fetch("https://validator.w3.org/nu/?out=json", { method: "POST", body: form });
  if (!response.ok) throw new Error("Nu Checker HTTP " + response.status + " for " + file);
  const report = await response.json();
  const messages = (report.messages ?? []).filter(message => message.type === "error");
  results.push({ file, errors: messages.length, messages });
  console.log(file + ": " + messages.length + " errors");
}
fs.mkdirSync("audit-results/motion", { recursive: true });
fs.writeFileSync("audit-results/motion/nu-html-checker.json", JSON.stringify(results, null, 2));
const total = results.reduce((sum, row) => sum + row.errors, 0);
fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, "\n### W3C Nu HTML Checker\n\n" + results.map(row => "- " + row.file + ": " + row.errors + " errors").join("\n") + "\n\nTotal errors: " + total + "\n");
if (total) process.exitCode = 1;
