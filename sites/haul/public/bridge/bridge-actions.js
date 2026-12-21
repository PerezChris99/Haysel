// Remote callers run this module on the Haul origin. Business logic stays in the
// owner-owned action module so the local agent and peer visitors use identical checks.
export { registerActions } from "../site-actions.js";
