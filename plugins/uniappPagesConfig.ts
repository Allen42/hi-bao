import {Plugin, createFilter} from "vite";

function uniappPagesConfig(mode: string): Plugin {
    const filter = createFilter(['**/pages-json*'])

    return {
        name: 'uniapp-pages-config',
        enforce: 'pre',
        transform(code, id) {
            if (!filter(id)) return null
            const pages = JSON.parse(code)
            pages.pages = pages.pages.filter(({path}) => path.startsWith(`pages/${mode}-side`))
            pages.subPackages = pages.subPackages.filter(({root}) => !/(client|agent)-side/.test(root) || root.startsWith(`packages/${mode}-side`))
            pages.tabBar.list = pages.tabBar.list.filter(({pagePath}) => pagePath.startsWith(`pages/${mode}-side`))
            return JSON.stringify(pages, null, 2)
        },
    }
}

export default uniappPagesConfig