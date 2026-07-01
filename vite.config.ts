import {defineConfig} from "vite";
import uni from "@dcloudio/vite-plugin-uni";
import uniappManifestAppIdConfig from "./plugins/uniappManifestAppIdConfig";
import uniappPagesConfig from "./plugins/uniappPagesConfig";
import uniappAssetsBase from "./plugins/uniappAssetsBase";
import uniappPagesCondition from "./plugins/uniappPagesCondition";
import uniappAssetsDevelopmentServer from "./plugins/uniappAssetsDevelopmentServer";
import uniappLayout from "./plugins/uniappLayout";

// https://vitejs.dev/config/
export default defineConfig(({mode}) => {
    return {
        plugins: [uniappLayout(mode), uniappManifestAppIdConfig(mode), uniappPagesConfig(mode), uni(), uniappAssetsBase(mode), uniappPagesCondition(), uniappAssetsDevelopmentServer()],
        build: {
            target: 'es2019'
        }
    }
});
