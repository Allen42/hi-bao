/// <reference types="vite/client" />

declare module '*.vue' {
    import { DefineComponent } from 'vue'
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/ban-types
    const component: DefineComponent<{}, {}, any>
    export default component
}

interface ImportMetaEnv {
    /** 应用首页路径 */
    readonly VITE_APPLICATION_HOME_PAGE_PATH: string
    /** 腾讯云IM即时通信服务 正式版AppID */
    readonly VITE_TENCENT_CLOUD_IM_SERVICE_APP_ID: string
    /** 腾讯云IM即时通信服务 体验版AppID */
    readonly VITE_TENCENT_CLOUD_DEV_IM_SERVICE_APP_ID: string
    /** 启用腾讯云IM即时通信服务控制台日志输出 */
    readonly VITE_TENCENT_CLOUD_IM_SERVICE_CONSOLE_LOGGING_ENABLED: 'true' | 'false'
    /** 应用的用户端类型。客户端或代理人端 */
    readonly VITE_APPLICATION_USER_SIDE_TYPE: 'clientSide' | 'agentSide'
    /** 另一端微信小程序 app id */
    readonly VITE_WECHAT_MINI_PROGRAM_APP_ID_OF_ANOTHER_SIDE: string
    /** 另一端微信小程序项目名 */
    readonly VITE_WECHAT_MINI_PROGRAM_PROJECT_NAME_OF_ANOTHER_SIDE: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}