import {fileURLToPath} from "node:url";
import {resolve} from "node:path";
import {loadEnv, Plugin} from "vite";

function uniappAssetsBase(mode: string): Plugin {
    return {
        name: 'uniapp-assets-base',
        enforce: 'post',
        config() {
            //@ts-ignore
            const {VITE_ASSETS_BASE_URL, UNI_NODE_ENV} = Object.assign({}, loadEnv(mode, fileURLToPath(new URL('..', import.meta.url))), process.env)
            if (UNI_NODE_ENV !== 'production' || !VITE_ASSETS_BASE_URL) return
            return {base: VITE_ASSETS_BASE_URL}
        },
        closeBundle() {
            //@ts-ignore
            const {VITE_ASSETS_BASE_URL, UNI_NODE_ENV, UNI_OUTPUT_DIR} = Object.assign({}, loadEnv(mode, fileURLToPath(new URL('..', import.meta.url))), process.env)
            if (UNI_NODE_ENV !== 'production' || !VITE_ASSETS_BASE_URL) return
            setTimeout(() => {
                console.log(`\n请将 ${resolve(UNI_OUTPUT_DIR, 'assets')} 目录上传到 ${VITE_ASSETS_BASE_URL} 下`)
            })
        }
    }
}

export default uniappAssetsBase