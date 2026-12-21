import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createDeploymentVersionPlugin} from "../../scripts/vite-deployment-plugin.mjs";

const root=dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root,
  plugins:[react(),createDeploymentVersionPlugin("market")],
  resolve:{alias:{"@shared":resolve(root,"../../shared")}},
  server:{fs:{allow:[resolve(root,"../..")]}},
  build:{outDir:"dist",emptyOutDir:true}
});
