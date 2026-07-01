import local from '@/configs/index.local'
const {miniProgram: {envVersion}} = uni.getAccountInfoSync()

const config = ({
    develop: {
        CONSOLE_PANEL_VISIBLE: true,
        SERVICE_BASE_URL: 'http://localhost:3000'
    },
    trial: {
        CONSOLE_PANEL_VISIBLE: true,
        SERVICE_BASE_URL: 'https://hi-bao.cn/hi/dev'
    },
    release: {
        CONSOLE_PANEL_VISIBLE: false,
        SERVICE_BASE_URL: 'https://hi-bao.cn/hi'
    }
} as const)[envVersion]

export const {
    SERVICE_BASE_URL,
    CONSOLE_PANEL_VISIBLE
} = Object.assign(config, local)
