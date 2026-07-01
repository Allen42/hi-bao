import {Plugin, loadEnv, createFilter} from "vite";
import {fileURLToPath} from 'node:url'

function uniappManifestAppIdConfig(mode: string): Plugin {
    const filter = createFilter(['**/manifest-json*'])

    return {
        name: 'uniapp-manifest-app-id-config',
        enforce: 'pre',
        transform(code, id) {
            if (!filter(id)) return null
            // @ts-ignore
            const {VITE_WECHAT_MINI_PROGRAM_APP_ID, VITE_WECHAT_MINI_PROGRAM_PROJECT_NAME, VITE_ASSETS_BASE_URL, UNI_NODE_ENV} = Object.assign({}, loadEnv(mode, fileURLToPath(new URL('..', import.meta.url))), process.env)
            const manifest = JSON.parse(code)
            manifest['mp-weixin'].appid = VITE_WECHAT_MINI_PROGRAM_APP_ID
            manifest['mp-weixin'].projectname = VITE_WECHAT_MINI_PROGRAM_PROJECT_NAME
            if (UNI_NODE_ENV === 'production' && VITE_ASSETS_BASE_URL) {
                manifest['mp-weixin'].packOptions = manifest['mp-weixin'].packOptions || {}
                manifest['mp-weixin'].packOptions.ignore = (manifest['mp-weixin'].packOptions.ignore || []).concat({type: 'folder', value: 'assets'})
            }
            return JSON.stringify(manifest, null, 2)
        },
    }
}

export default uniappManifestAppIdConfig