import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

const script = resolve("scripts/download-visual-baseline.sh");
const fakeGh = `#!/usr/bin/env bash
set -eu
if [ "$1" = api ] && [ "$2" = --paginate ]; then
  printf '%s\\n' 20 30 20 10 40
elif [ "$1" = api ]; then
  case "$2" in
    */40/jobs) exit 8;;
    */30/jobs) echo failure;;
    */20/jobs) echo success;;
    */10/jobs) echo success;;
    */20) echo pull_request;;
    */10) echo push;;
    *) exit 8;;
  esac
elif [ "$1" = run ] && [ "$2" = download ] && [ "$3" = 10 ]; then
  [ "$FAIL_DOWNLOAD" = 0 ]
else
  exit 9
fi
`;

test(
  "visual baseline discovery paginates and binds only a downloaded verified main push",
  { skip: process.platform === "win32" },
  (t) => {
    const directory = mkdtempSync(join(tmpdir(), "brentwood-visual-baseline-"));
    t.after(() => rmSync(directory, { recursive: true, force: true }));
    writeFileSync(join(directory, "gh"), fakeGh, { mode: 0o755 });
    const environmentFile = join(directory, "env");
    const run = (failDownload) => {
      writeFileSync(environmentFile, "");
      return spawnSync("bash", [script], {
        cwd: directory,
        encoding: "utf8",
        env: {
          ...process.env,
          PATH: `${directory}:${process.env.PATH}`,
          GITHUB_REPOSITORY: "owner/repo",
          GITHUB_RUN_ID: "40",
          GITHUB_ENV: environmentFile,
          FAIL_DOWNLOAD: failDownload ? "1" : "0",
        },
      });
    };
    const success = run(false);
    assert.equal(success.status, 0, success.stderr);
    assert.equal(readFileSync(environmentFile, "utf8"), "BRENTWOOD_VISUAL_BASELINE_RUN=10\n");
    const failure = run(true);
    assert.notEqual(failure.status, 0);
    assert.equal(readFileSync(environmentFile, "utf8"), "");
  },
);
