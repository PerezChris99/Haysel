export function disposeAgentRuntime(instance) {
  const engine = instance?.engine;
  if (!engine) return;

  try { engine.resetHistory?.(); } catch {}
  try { engine.sandbox?.terminate?.(); } catch {}
  try { engine.top?.llm && (engine.top.llm.apiKey = ""); } catch {}
  try { engine.byokKey = ""; } catch {}
  try { engine.routerOverride = ""; } catch {}
  try { engine.onConsent = null; } catch {}
  try { engine.onLinkRequired = null; } catch {}
  try { engine.onAnswerDelta = null; } catch {}

  // The pinned runtime exposes this diagnostic handle but no public dispose()
  // method. Remove only the handle belonging to this engine instance.
  try {
    if (globalThis.window?.__nsweb?.engine === engine) {
      delete globalThis.window.__nsweb;
    }
  } catch {}
}
