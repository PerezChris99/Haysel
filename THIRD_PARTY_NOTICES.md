# Third-party notices

## nsDeploy browser runtime

Haysel vendors the browser runtime from **Cognizant AI Lab's nsDeploy** repository:

- Source: https://github.com/cognizant-ai-lab/nsdeploy
- Pinned upstream commit: `58e5f31f1ab279c918cc091f394a479c7703526c`
- Upstream runtime path: `nsdeploy/runtime/`
- Licence: Apache License, Version 2.0
- Licence text: [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt)

The repository's `scripts/runtime-lock.json` records the exact vendored files and their upstream Git blob SHA-1 values. `scripts/vendor-runtime.mjs` verifies those values when fetching the runtime. Haysel does not claim authorship of the upstream runtime and the root MIT licence does not replace the runtime's Apache-2.0 terms.

Copyright and licence notices in the upstream files are retained. Any redistribution or modification of those files remains subject to Apache-2.0, including its conditions concerning notices, attribution and modifications.

## npm dependencies

The Market, Farm and Haul applications depend on third-party npm packages declared in the workspace manifests and pinned in `package-lock.json`. Each dependency retains its own licence. Review the package metadata and licence texts for the exact dependency tree used in the submission build; do not assume the root MIT licence applies to those packages.

## Haysel-authored material

Unless a file states otherwise or is identified above as a vendored third-party file, Haysel-authored source and documentation are licensed under the repository's MIT licence.
