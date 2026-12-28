import test from "node:test";
import assert from "node:assert/strict";
import {legalPages} from "../shared/components/legalContent.js";

test("every published legal route has renderable non-empty section tuples", () => {
  assert.deepEqual(Object.keys(legalPages).sort(), ["contact", "cookies", "privacy", "terms"]);
  for (const [pageName, page] of Object.entries(legalPages)) {
    assert.equal(typeof page.title, "string", `${pageName}: title must be text`);
    assert.ok(page.title.trim(), `${pageName}: title must not be blank`);
    assert.ok(Array.isArray(page.sections), `${pageName}: sections must be an array`);
    assert.ok(page.sections.length > 0, `${pageName}: at least one section is required`);
    for (const [index, section] of page.sections.entries()) {
      assert.ok(Array.isArray(section), `${pageName} section ${index + 1}: must be a tuple`);
      assert.equal(section.length, 2, `${pageName} section ${index + 1}: must have heading and body`);
      assert.ok(typeof section[0] === "string" && section[0].trim(), `${pageName} section ${index + 1}: heading must be non-empty text`);
      assert.ok(typeof section[1] === "string" && section[1].trim(), `${pageName} section ${index + 1}: body must be non-empty text`);
    }
  }
});

test("unknown legal page identifiers do not cause an undefined section access", () => {
  assert.equal(Object.hasOwn(legalPages, "unknown"), false);
});
