import path from 'node:path'
import {Plugin} from "vite";
import {OutputAsset} from 'rollup'

function uniappPagesCondition(): Plugin {
    return {
        name: 'uniapp-pages-condition',
        enforce: 'post',
        generateBundle(_, bundle) {
            if (!bundle['project.config.json'] || !bundle['app.json']) return
            const asset = bundle['project.config.json'] as OutputAsset
            const app = JSON.parse((bundle['app.json'] as OutputAsset).source as string)
            const projectConfig = JSON.parse(asset.source as string)
            const pages = app.pages.concat(app.subPackages.map(({root, pages}) => {
                return pages.map(page => path.posix.join(root, page))
            }).flat())
            projectConfig.condition = projectConfig.condition || {}
            projectConfig.condition.miniprogram = projectConfig.condition.miniprogram || {}
            projectConfig.condition.miniprogram.list = (projectConfig.condition.miniprogram.list || []).filter(({pathName}) => pages.includes(pathName))
            asset.source = JSON.stringify(projectConfig, null, 2)
        }
    }
}

export default uniappPagesCondition