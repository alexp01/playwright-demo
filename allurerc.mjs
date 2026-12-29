import { defineConfig } from "allure";

export default defineConfig({
  // One line is added to this file each time a report is generated; the trend charts are built from it.
  // On GitHub Actions the file is kept between runs on the "allure-history" branch (see playwright.yml).
  historyPath: "./history.jsonl",
  // Number of past runs to keep. Same limit as in the save-history job of playwright.yml.
  historyLimit: 100,
});
