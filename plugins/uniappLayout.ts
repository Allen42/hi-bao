import {Plugin} from "vite";
import pages from "../src/pages.json"

const paths = pages.pages.map(({path}) => path).concat(
    pages.subPackages.map(({pages}) => pages.map(({path}) => path)).flat()
)
function uniappLayout(mode: string): Plugin {
    return {
        name: 'uniapp-layout',
        enforce: 'pre',
        transform(code, id) {
            if (!(paths.some(path => id.includes(path)) && id.toLowerCase().endsWith('.vue'))) return code
            const sourceCode = code.replace(/(<script .*?>)([\s\S]+?)(<\/script>)/, `
                $1\nimport UniappLayout from "@/layouts/${mode}.vue";$2$3
            `.trim()).replace(/(<template>)([\s\S]+)(<\/template>)/, `
                $1\n<UniappLayout>$2</UniappLayout>\n$3
            `.trim())
            return sourceCode
        },
    }
}

export default uniappLayout
