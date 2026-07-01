import { reactive } from "vue"

export const bubbleState = reactive({
    visible: false,
    message: ""
})

const tabularPages = [
    "/pages/client-side/home/index",
    "/pages/client-side/requirement-publishing/index",
    "/pages/client-side/personal-center/index"
]

function isTabularPage() {
    const pages = getCurrentPages()
    const current = pages[pages.length - 1]
    console.log('pages', pages, current)
    return tabularPages.includes("/" + current.route)
}


export function showBubble(text: string) {
    if (!isTabularPage()) return
    bubbleState.message = text
    bubbleState.visible = true
}

export function hideBubble() {
    bubbleState.visible = false
}
