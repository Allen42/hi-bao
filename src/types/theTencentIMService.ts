import {ChatSDK, type Conversation, type Message, type Profile} from "@tencentcloud/chat";

export type IMResponse<T> = {
    code: number
    data: T
}

export interface ChatSDKWithResponse extends ChatSDK {
    getMessageList(...args: Parameters<ChatSDK['getMessageList']>): Promise<IMResponse<{
        messageList: Message[]
        /** 用于续拉，分页续拉时需传入该字段 */
        nextReqMessageID: string
        /** 表示是否已经拉完所有消息。isCompleted 为 true 时，nextReqMessageID 为 ""。*/
        isCompleted: boolean
    }>>
    getUserProfile(...args: Parameters<ChatSDK['getUserProfile']>): Promise<IMResponse<Profile[]>>
    getConversationList(...args: Parameters<ChatSDK['getConversationList']>): Promise<IMResponse<{
        conversationList: (Omit<Conversation, 'lastMessage'> & {
            /** 对话的最新消息 */
            lastMessage: {
                /** 当前会话最新消息的时间戳，单位：秒 */
                lastTime: number
                /** 最新消息的内容，用于展示。可能值：文本消息内容、"[图片]"、"[语音]"、"[位置]"、"[表情]"、"[文件]"、"[自定义消息]"。 */
                messageForShow: string
            }
        })[]
        /** 从云端同步会话列表是否完成 */
        isSyncCompleted: boolean
    }>>
}

export type TextPayload = {
    text: string
}

export type ImagePayload = {
    imageFormat: ImageFormat
    imageInfoArray: {
        width: number
        height: number
        /** 图片地址，可用于渲染 */
        url: string
        /** 图片大小，单位：Byte */
        size: number
        /**
         * 0 = 原图
         * 1 = 198p压缩图
         * 2 = 720p压缩图
         * */
        type: 0 | 1 | 2
    }[]
}

enum ImageFormat {
    JPEG = 1,
    GIF = 2,
    PNG = 3,
    BMP = 4,
    Other = 255
}

export type AudioPayload = {
    /** 音频地址，可用于播放 */
    url: string
    /** 文件大小，单位：Byte */
    size: number
    /** 音频时长，单位：秒 */
    second: number
}

export type VideoPayload = {
    /** 视频文件的格式 */
    videoFormat: string
    /** 视频文件的时长，单位秒，整型（Web 端创建视频消息时不支持获取视频时长，videoSecond 为0）*/
    videoSecond: number
    /** 视频文件大小，单位：Byte */
    videoSize: number
    /** 视频文件的地址，可用于播放 */
    videoUrl: string
    /** 视频封面图宽度 */
    snapshotWidth: number
    /** 视频封面图高度 */
    snapshotHeight: number
    /** 视频封面图地址，可用于渲染（上传插件需要使用 tim-upload-plugin） */
    snapshotUrl: string
}

export type FilePayload = {
    /** 文件名 */
    fileName: string
    /** 文件地址 */
    fileUrl: string
    /** 文件大小，单位：Byte */
    fileSize: number
}

export type CustomPayload = {
    /** 自定义消息的 data 字段 */
    data: string
    /** 自定义消息的 description 字段 */
    description: string
    /** 自定义消息的 extension 字段 */
    extension: string
}