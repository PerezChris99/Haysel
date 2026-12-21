export function createDeploymentVersionPlugin(site, { env = process.env, now = Date.now } = {}) {
  if (!["market", "farm", "haul"].includes(site)) {
    throw new Error(`Unknown Haysel site: ${site}`);
  }

  const buildTime = now();
  const commitSha = String(
    env.CF_PAGES_COMMIT_SHA || env.COMMIT_REF || env.GITHUB_SHA || ""
  ).trim() || null;
  const version = `${commitSha ? commitSha.slice(0, 12) : "local"}-${buildTime.toString(36)}`;
  const deployment = {
    site,
    version,
    commitSha,
    builtAt: new Date(buildTime).toISOString()
  };
  const versionJson = `${JSON.stringify(deployment)}\n`;

  const refreshScript = `(function () {
  "use strict";
  var markerName = "_haysel_deployment";
  var reloadedTarget = null;

  try {
    var currentUrl = new URL(window.location.href);
    reloadedTarget = currentUrl.searchParams.get(markerName);
    if (reloadedTarget) {
      currentUrl.searchParams.delete(markerName);
      window.history.replaceState(window.history.state, "", currentUrl.toString());
    }
  } catch (error) {
    console.warn("[Haysel] Could not normalise the deployment refresh URL.", error);
  }

  var checking = false;

  async function checkForNewDeployment() {
    var localVersion = window.__HAYSEL_APP_BUILD_VERSION__;
    if (!localVersion || checking || document.visibilityState === "hidden") return;

    checking = true;
    try {
      var response = await fetch("/deployment-version.json?check=" + Date.now(), {
        cache: "no-store",
        credentials: "same-origin",
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("Version endpoint returned HTTP " + response.status);

      var deployment = await response.json();
      var remoteVersion = deployment && deployment.version;
      if (
        typeof remoteVersion === "string" &&
        remoteVersion.length > 0 &&
        remoteVersion !== localVersion &&
        remoteVersion !== reloadedTarget
      ) {
        var nextUrl = new URL(window.location.href);
        nextUrl.searchParams.set(markerName, remoteVersion);
        window.location.replace(nextUrl.toString());
        return;
      }
    } catch (error) {
      console.warn("[Haysel] Could not check for a newer deployment; the current page remains usable.", error);
    } finally {
      checking = false;
    }
  }

  function startWatcher() {
    if (!window.__HAYSEL_APP_BUILD_VERSION__) {
      window.setTimeout(startWatcher, 200);
      return;
    }
    checkForNewDeployment();
    window.setInterval(checkForNewDeployment, 30000);
  }

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) checkForNewDeployment();
  });
  window.addEventListener("online", checkForNewDeployment);
  startWatcher();
})();`;

  const diagnosticsScript = `(function () {
  "use strict";
  var root = document.getElementById("root");

  function showFailure(title, detail) {
    if (document.getElementById("haysel-startup-error")) return;
    var target = root || document.body;
    var panel = document.createElement("main");
    panel.id = "haysel-startup-error";
    panel.className = "app-fatal-error";
    panel.setAttribute("role", "alert");

    var heading = document.createElement("h1");
    heading.textContent = title;
    var message = document.createElement("p");
    message.textContent = String(detail || "Unknown application startup error.").slice(0, 500);
    var guidance = document.createElement("p");
    guidance.textContent = "Reload the page. If the problem continues, report this message to the project owner.";
    var retry = document.createElement("button");
    retry.type = "button";
    retry.className = "btn";
    retry.textContent = "Reload page";
    retry.addEventListener("click", function () { window.location.reload(); });

    panel.appendChild(heading);
    panel.appendChild(message);
    panel.appendChild(guidance);
    panel.appendChild(retry);
    target.replaceChildren(panel);
  }

  window.addEventListener("error", function (event) {
    var source = event.target;
    if (source && source !== window) {
      if (String(source.tagName || "").toUpperCase() === "SCRIPT") {
        showFailure("Haysel could not load an application script.", source.src || "A script resource failed.");
      }
      return;
    }
    if (event.message || event.error) {
      showFailure("Haysel encountered an application startup error.", event.message || (event.error && event.error.message));
    }
  }, true);

  window.addEventListener("unhandledrejection", function (event) {
    var reason = event.reason;
    showFailure(
      "Haysel encountered an unhandled startup error.",
      reason && reason.message ? reason.message : String(reason || "Unknown asynchronous error.")
    );
  });

  window.setTimeout(function () {
    if (root && root.dataset.hayselAppReady !== "true") {
      showFailure(
        "Haysel did not finish loading.",
        "The application did not mount within 20 seconds. Check the connection and reload the page."
      );
    }
  }, 20000);
})();`;

  const plugin = {
    name: `haysel-deployment-runtime-${site}`,
    config() {
      return {
        define: {
          __HAYSEL_BUILD_VERSION__: JSON.stringify(version)
        }
      };
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = new URL(request.url || "/", "http://localhost").pathname;
        const assets = {
          "/deployment-version.json": ["application/json; charset=utf-8", versionJson],
          "/deployment-refresh.js": ["text/javascript; charset=utf-8", refreshScript],
          "/site-diagnostics.js": ["text/javascript; charset=utf-8", diagnosticsScript]
        };
        const asset = assets[pathname];
        if (!asset) return next();
        response.statusCode = 200;
        response.setHeader("Content-Type", asset[0]);
        response.setHeader("Cache-Control", "no-store");
        response.end(asset[1]);
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "deployment-version.json", source: versionJson });
      this.emitFile({ type: "asset", fileName: "deployment-refresh.js", source: refreshScript });
      this.emitFile({ type: "asset", fileName: "site-diagnostics.js", source: diagnosticsScript });
    }
  };

  return plugin;
}
