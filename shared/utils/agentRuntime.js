export function disposeAgentRuntime(instance) {
  const engine = instance?.engine;
  if (!engine) return;

  const unmountedError = new Error("The agent runtime was unmounted.");

  // Reject in-flight sandbox work before terminating its worker so awaiting
  // agent calls settle instead of remaining pending forever.
  try {
    const pending = engine.sandbox?.pending;
    if (pending instanceof Map) {
      for (const task of pending.values()) {
        try { task.reject?.(unmountedError); } catch {}
      }
      pending.clear();
    }
  } catch {}

  // The pinned nsDeploy ToolSandbox API exposes dispose(), not terminate().
  try { engine.sandbox?.dispose?.(); } catch {}
  try { engine.sandbox?.bundles?.clear?.(); } catch {}

  // Peer sessions own LlmClient instances too; clear every in-memory key
  // reference before releasing the registry cache.
  try {
    const sessions = engine.registry?.cache;
    if (sessions instanceof Map) {
      for (const session of sessions.values()) {
        try { if (session?.llm) session.llm.apiKey = ""; } catch {}
      }
      sessions.clear();
    }
  } catch {}

  try { if (engine.top?.llm) engine.top.llm.apiKey = ""; } catch {}
  try { engine.byokKey = ""; } catch {}
  try { engine.routerOverride = ""; } catch {}
  try { engine.modelOverride = ""; } catch {}
  try { engine.byokRouter = ""; } catch {}
  try { engine.resetHistory?.(); } catch {}
  try { engine.consent?.clear?.(); } catch {}
  try { engine.runtimeAllowedPeers?.clear?.(); } catch {}

  // Registered action closures may retain site module state. Dispose the
  // registry's host forms and release the entries when the route unmounts.
  try { engine.actions?.hostForms?.dispose?.(); } catch {}
  try { engine.actions?.entries?.clear?.(); } catch {}
  try { engine.actions?.discoveryIssues?.splice?.(0); } catch {}
  try { if (engine.actions) engine.actions.onChange = null; } catch {}
  try { engine.agentRunner = null; } catch {}

  try { engine.onConsent = null; } catch {}
  try { engine.onLinkRequired = null; } catch {}
  try { engine.onActionConfirm = async () => false; } catch {}

  // The pinned runtime exposes this diagnostic handle but no public Engine
  // dispose() method. Remove only the handle owned by this engine instance.
  try {
    if (globalThis.window?.__nsweb?.engine === engine) {
      delete globalThis.window.__nsweb;
    }
  } catch {}
}
