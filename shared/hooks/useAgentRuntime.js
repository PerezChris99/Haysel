import {useEffect, useRef, useState} from "react";
import {disposeAgentRuntime} from "../utils/agentRuntime.js";

export function useAgentRuntime() {
  const [state, setState] = useState("loading");
  const [detail, setDetail] = useState("");
  const mountRef = useRef(null);
  const bootPromiseRef = useRef(null);
  const lifecycleRef = useRef({active:false, generation:0, instance:null});

  useEffect(() => {
    const lifecycle = lifecycleRef.current;
    lifecycle.active = true;
    lifecycle.generation += 1;
    let mounted = true;
    const mount = mountRef.current;

    if (!mount) {
      setState("error");
      setDetail("Agent mount element is unavailable.");
      return () => {
        mounted = false;
        lifecycle.active = false;
      };
    }

    if (!bootPromiseRef.current) {
      bootPromiseRef.current = import(/* @vite-ignore */ "/runtime/index.js")
        .then(({boot}) => {
          if (typeof boot !== "function") throw new Error("Agent runtime does not export boot().");
          return boot(mount);
        })
        .then(instance => {
          lifecycle.instance = instance;
          // A route may have unmounted while the runtime was still loading.
          if (!lifecycle.active) {
            disposeAgentRuntime(instance);
            if (lifecycle.instance === instance) lifecycle.instance = null;
          }
          return instance;
        });
    }

    bootPromiseRef.current
      .then(() => {
        if (mounted) setState("ready");
      })
      .catch(error => {
        if (mounted) {
          setState("error");
          setDetail(error?.message || "The browser agent runtime could not start.");
        }
      });

    return () => {
      mounted = false;
      lifecycle.active = false;
      const cleanupGeneration = ++lifecycle.generation;
      // StrictMode intentionally runs an effect cleanup/setup cycle in
      // development. The microtask lets the replacement setup claim the same
      // pending boot before a real unmount disposes it.
      queueMicrotask(() => {
        if (lifecycle.active || lifecycle.generation !== cleanupGeneration) return;
        const instance = lifecycle.instance;
        lifecycle.instance = null;
        if (instance) disposeAgentRuntime(instance);
      });
    };
  }, []);

  return {state, detail, mountRef};
}
