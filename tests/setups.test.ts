import { test } from "node:test";
import assert from "node:assert/strict";
import { artifactOf, primary, stepsFor } from "../lib/runtimes.ts";
import { measuredFor } from "../lib/measured.ts";
import type { Model, Speed, Variant } from "../lib/types.ts";

const v = (cmd: string): Variant => ({ quant: "q4", gb: 1, cmd });

test("an Ollaya command gets its own runtime with install steps", () => {
  const d = v("ollaya run winnow:e4b");
  assert.deepEqual(artifactOf(d), { kind: "ollaya" });
  assert.equal(primary(d).runtime.id, "ollaya");
  assert.deepEqual(stepsFor(d), [{ runtime: "ollaya", steps: [{ label: "run it in the terminal", cmd: "ollaya run winnow:e4b" }] }]);
  assert.ok(primary(d).runtime.install.some((i) => i.cmd?.includes("ollaya.dev/install.sh")));
});

test("runs from an SSD or over several machines never stand for one machine's speed", () => {
  const m = { id: "big", name: "Big", provider: "X" } as Model;
  const run = (x: Partial<Speed>): Speed => ({ model: "big", hardware: "Somewhere", kind: "nvidia", value: 1, unit: "tok/s", source: "https://example.org", ...x });
  const only = (xs: Speed[]) => measuredFor(xs, [], m, null, null, null);
  assert.equal(only([run({ offload: "ssd", value: 3 })]), null);
  assert.equal(only([run({ machines: 6, value: 27 })]), null);
  assert.equal(only([run({ offload: "ssd", value: 3 }), run({ machines: 6, value: 27 }), run({ offload: "experts", value: 5 })])?.speed.value, 5);
});
