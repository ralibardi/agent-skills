import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SKILLS_DIR = fileURLToPath(new URL("../skills", import.meta.url));
const fields = new Set(["name", "description", "license", "allowed-tools", "metadata", "compatibility"]);

// Dependency-free checks for the simple frontmatter used here. Use skills-ref
// for full YAML parsing and validation against the Agent Skills specification.
function checkSkill(name, text) {
  assert.match(name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, "invalid skill name");
  assert.ok(name.length <= 64, "skill name exceeds 64 characters");

  const match = text.replaceAll("\r\n", "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  assert.ok(match, "expected YAML frontmatter followed by Markdown");
  const [, header, body] = match;
  assert.ok(body.trim(), "missing skill instructions");
  assert.doesNotMatch(body, new RegExp(`^---\\nname: ${name}\\ndescription:`, "m"), "second skill document");

  const values = new Map();
  for (const field of header.matchAll(/^([\w-]+):[ \t]*(.*)((?:\n[ \t]+.*)*)/gm)) {
    const [, key, value, continuation] = field;
    assert.ok(fields.has(key), `unsupported frontmatter field: ${key}`);
    assert.ok(!values.has(key), `duplicate frontmatter field: ${key}`);
    if (/^[>|][+-]?$/.test(value)) {
      const lines = continuation.trim().split(/\n[ \t]*/);
      values.set(key, lines.join(value.startsWith(">") ? " " : "\n"));
    } else if (/^(["']).*\1$/.test(value)) {
      values.set(key, value.slice(1, -1));
    } else {
      assert.doesNotMatch(value, /: | #/, `quote the YAML value of ${key} or use a block scalar`);
      values.set(key, value);
    }
  }
  assert.equal(values.get("name"), name, "name must match the folder");
  const description = values.get("description")?.trim();
  assert.ok(description, "description is required");
  assert.ok([...description].length <= 1024, "description exceeds 1024 characters");
  assert.doesNotMatch(description, /[<>]/, "Codex descriptions cannot contain angle brackets");
}

test("frontmatter accepts LF and CRLF and checks the full folded description", () => {
  const text = "---\nname: example\ndescription: >-\n  First line\n  second line\n---\nInstructions";
  checkSkill("example", text);
  checkSkill("example", text.replaceAll("\n", "\r\n"));
  assert.throws(() => checkSkill("example", text.replace("second line", "a".repeat(1024))), /1024/);
});

test("rejects duplicate documents, missing instructions and unsupported fields", () => {
  const header = "---\nname: example\ndescription: Example skill\n---\n";
  const skill = header + "Do the work.\n";
  assert.throws(() => checkSkill("example", skill + skill), /second skill document/);
  assert.throws(() => checkSkill("example", header), /missing skill instructions/);
  assert.throws(
    () => checkSkill("example", skill.replace("name:", "disable-model-invocation: true\nname:")),
    /unsupported frontmatter field/,
  );
});

const skills = readdirSync(SKILLS_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

test("the repository contains skills", () => {
  assert.ok(skills.length > 0);
});

for (const name of skills) {
  test(`${name}: valid frontmatter and instructions`, () => {
    checkSkill(name, readFileSync(join(SKILLS_DIR, name, "SKILL.md"), "utf8"));
  });
}
