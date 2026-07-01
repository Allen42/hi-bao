import http from 'node:http'
import os from 'node:os'
import type {AddressInfo} from 'node:net'
import {resolve, relative} from 'node:path'
import {pathToFileURL, fileURLToPath} from 'node:url'
import {Plugin} from "vite";
import handler from 'serve-handler'
import type {OutputAsset} from "rollup";

function uniappAssetsDevelopmentServer(): Plugin {
    return {
        name: 'uniapp-assets-development-server',
        enforce: 'post',
        async config({base}) {
            const {UNI_NODE_ENV, assetsBaseURL} = Object.assign(process.env, {assetsBaseURL: base})
            const isNetworkBaseURL = assetsBaseURL.startsWith('http:') || assetsBaseURL.startsWith('https:')
            if (UNI_NODE_ENV !== 'development') return {build: {assetsInlineLimit: isNetworkBaseURL ? 4 << 10 : 1 << 30}}
            const virtualInterfacePrefixes = ['docker', 'br-', 'vEthernet', 'VirtualBox', 'vmnet', 'utun']
            const interfaces = Object.entries(os.networkInterfaces())
                .filter(([name]) => !virtualInterfacePrefixes.some(prefix => name.startsWith(prefix))).map(([_, addresses]) => addresses).flat()
            const address = interfaces.find(({family, internal}) => family === 'IPv4' && !internal)?.address || '127.0.0.1'
            const server = http.createServer((request, response) => handler(request, response, {public: 'dist/dev/mp-weixin'}))
            await new Promise<void>(resolve => server.listen(0, '0.0.0.0', resolve))
            const developmentServerBaseURL = process.env.assetsBaseURL = `http://${address}:${(server.address() as AddressInfo).port}`
            console.log(`静态资源开发服务器已启动。${developmentServerBaseURL}`)
            return {base: developmentServerBaseURL}
        },
        generateBundle(_, bundle) {
            const {UNI_OUTPUT_DIR, assetsBaseURL} = process.env
            const files = Object.values(bundle).filter((file): file is OutputAsset => file.fileName.endsWith('.wxss'))
            files.forEach((file) => {
                const {fileName, source} = file
                if (typeof source !== 'string') return
                file.source = source.replace(/url\(([^()]+)\)/g, function (matched, url) {
                    url = url.replace(/^['"]|['"]$/g, '')
                    if (url.startsWith('data:') || url.startsWith('http:') || url.startsWith('https:') || url.startsWith('/')) return matched
                    const filePath = new URL(url, pathToFileURL(resolve(UNI_OUTPUT_DIR, fileName)))
                    const relativePath = relative(UNI_OUTPUT_DIR, fileURLToPath(filePath))
                    return `url("${new URL(relativePath, assetsBaseURL.replace(/\/?$/, '/'))}")`
                })
            })
        }
    }
}

export default uniappAssetsDevelopmentServer