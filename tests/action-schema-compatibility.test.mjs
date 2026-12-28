import test from "node:test";
import assert from "node:assert/strict";
import {
  registerActions as registerMarketActions
} from "../sites/market/public/site-actions.js";
import {
  registerActions as registerFarmActions,
  registerBridgeActions as registerFarmBridgeActions
} from "../sites/farm/public/site-actions.js";
import {
  registerActions as registerHaulActions,
  registerBridgeActions as registerHaulBridgeActions
} from "../sites/haul/public/site-actions.js";

// This is the exact supported JSON Schema keyword subset in the pinned
// nsDeploy runtime's ActionRegistry.checkSchema. Keep it aligned with
// scripts/runtime-lock.json; in particular, that runtime does not support
// JSON Schema's multipleOf keyword.
const SUPPORTED_SCHEMA_KEYS = new Set([
  "type", "properties", "required", "additionalProperties", "items", "enum",
  "minimum", "maximum", "minLength", "maxLength", "minItems", "maxItems",
  "format", "title", "description", "default"
]);
const SUPPORTED_TYPES = new Set(["object", "array", "string", "integer", "number", "boolean"]);
const SUPPORTED_FORMATS = new Set(["date", "email"]);

function assertRuntimeSchema(schema, path = "inputSchema", depth = 0) {
  assert.ok(schema && typeof schema === "object" && !Array.isArray(schema), `${path} must be an object`);
  assert.ok(depth <= 8, `${path} exceeds the runtime schema depth limit`);
  for (const key of Object.keys(schema)) {
    assert.ok(SUPPORTED_SCHEMA_KEYS.has(key) || key.startsWith("x-"), `${path} uses unsupported keyword "${key}"`);
  }
  assert.ok(SUPPORTED_TYPES.has(schema.type), `${path} has unsupported type "${schema.type}"`);
  if (schema.format) assert.ok(SUPPORTED_FORMATS.has(schema.format), `${path} has unsupported format "${schema.format}"`);
  if (schema.type === "object") {
    assert.ok(schema.properties && typeof schema.properties === "object" && !Array.isArray(schema.properties), `${path}.properties must be an object`);
    if (schema.additionalProperties !== undefined) assert.equal(schema.additionalProperties, false, `${path} must reject additional properties`);
    for (const name of schema.required || []) assert.ok(Object.hasOwn(schema.properties, name), `${path}.required references missing property "${name}"`);
    for (const [name, child] of Object.entries(schema.properties)) assertRuntimeSchema(child, `${path}.properties.${name}`, depth + 1);
  }
  if (schema.type === "array") assertRuntimeSchema(schema.items, `${path}.items`, depth + 1);
}

test("all published local and bridge action schemas are accepted by the pinned nsDeploy runtime", () => {
  const registrations = [
    ["Market local", registerMarketActions, ["get_market_state", "create_request", "confirm_deal"]],
    ["Farm local", registerFarmActions, ["list_lots", "reserve_lot"]],
    ["Farm bridge", registerFarmBridgeActions, ["list_lots", "reserve_lot"]],
    ["Haul local", registerHaulActions, ["quote_truck", "reserve_truck"]],
    ["Haul bridge", registerHaulBridgeActions, ["quote_truck", "reserve_truck"]]
  ];

  for (const [label, register, expectedNames] of registrations) {
    const definitions = [];
    register({ register: definition => definitions.push(definition) });
    assert.deepEqual(definitions.map(definition => definition.name), expectedNames, `${label} action names changed unexpectedly`);
    for (const definition of definitions) {
      assert.ok(definition.name, `${label} action is missing a name`);
      assert.equal(definition.inputSchema?.type, "object", `${label}.${definition.name} must use an object input schema`);
      assertRuntimeSchema(definition.inputSchema, `${label}.${definition.name}.inputSchema`);
      assert.equal(typeof definition.execute, "function", `${label}.${definition.name} must have an executable handler`);
    }
  }
});
