import TencentCloudChat, {type Message} from '@tencentcloud/chat'
import TIMUploadPlugin from 'tim-upload-plugin'
import numeral from "numeral";
import {wrapWithMemoryCache} from "@/services/common";
import type {
    AudioPayload,
    ChatSDKWithResponse, CustomPayload, FilePayload,
    ImagePayload,
    TextPayload,
    VideoPayload
} from "@/types/theTencentIMService";
import type {OrderType} from "@/types/common";
const {miniProgram: {envVersion}} = uni.getAccountInfoSync()

const SDKAppID = envVersion === 'release' ? import.meta.env.VITE_TENCENT_CLOUD_IM_SERVICE_APP_ID : import.meta.env.VITE_TENCENT_CLOUD_DEV_IM_SERVICE_APP_ID
export const initTencentIMService = wrapWithMemoryCache(function () {
    const chat: ChatSDKWithResponse = TencentCloudChat.create({SDKAppID: Number(SDKAppID)})
    chat.setLogLevel(import.meta.env.PROD ? 1 : import.meta.env.VITE_TENCENT_CLOUD_IM_SERVICE_CONSOLE_LOGGING_ENABLED === 'true' ? 0 : 4)
    chat.registerPlugin({'tim-upload-plugin': TIMUploadPlugin});
    return chat
})

const EVENT_TENCENT_IM_SERVICE_LOGIN_FAILED = `${Date.now()}_${Math.floor(Math.random() * 89999 + 10000)}`

export const readyForTencentIMService = async function () {
    const chat = await initTencentIMService()
    if (chat.isReady()) return chat
    let _resolve = () => {}
    await new Promise<void>(((resolve, reject) => {
        chat.on(TencentCloudChat.EVENT.SDK_READY, _resolve = resolve)
        uni.$once(EVENT_TENCENT_IM_SERVICE_LOGIN_FAILED, reject)
    })).finally(() => chat.off(TencentCloudChat.EVENT.SDK_READY, _resolve))
    return chat
}

export async function loginToTencentIMServiceFailed(reason: unknown) {
    uni.$emit(EVENT_TENCENT_IM_SERVICE_LOGIN_FAILED, reason)
    throw reason
}

export async function fetchMessagesOfConversation(params: Parameters<ChatSDKWithResponse['getMessageList']>[0] & {
    previousConversation: Partial<Awaited<ReturnType<typeof fetchMessagesOfConversation>>>
}): Promise<{messages: NonNullable<ReturnType<typeof convertMessage>>[], nextReqMessageID: string, isCompleted: boolean}> {
    const {previousConversation, ...restParams} = params
    const chat = await readyForTencentIMService()
    const {data: {messageList, nextReqMessageID, isCompleted}} = await chat.getMessageList({...restParams, nextReqMessageID: previousConversation.nextReqMessageID})
    const messages = messageList.map(convertMessage).filter((message): message is NonNullable<typeof message> => Boolean(message))
    const messageIds = new Set<string>()
    const allMessages = messages.concat(previousConversation?.messages || []).filter((message) => {
        const isExist = messageIds.has(message.messageId)
        messageIds.add(message.messageId)
        return !isExist
    }).sort((a, b) => a.time - b.time)

    return {messages: allMessages, nextReqMessageID, isCompleted}
}

export function convertMessage(message: Message) {
    const {type, to, from, flow, time, ID: messageId} = message
    const rest = {to, from, flow, time, messageId}
    if (type === TencentCloudChat.TYPES.MSG_TEXT) return {...rest, type, ...convertTextMessage(message)}
    else if (type === TencentCloudChat.TYPES.MSG_IMAGE) return {...rest, type, ...convertImageMessage(message)}
    else if (type === TencentCloudChat.TYPES.MSG_VIDEO) return {...rest, type, ...convertVideoMessage(message)}
    else if (type === TencentCloudChat.TYPES.MSG_AUDIO) return {...rest, type, ...convertAudioMessage(message)}
    else if (type === TencentCloudChat.TYPES.MSG_FILE) return {...rest, type, ...convertFileMessage(message)}
    else if (type === TencentCloudChat.TYPES.MSG_CUSTOM) return {...rest, type, ...convertCustomMessage(message)}
}

function convertTextMessage({payload}: Message) {
    const {text} = payload as TextPayload
    return {payload: text} as const
}

function convertImageMessage({payload}: Message) {
    const {imageInfoArray} = payload as ImagePayload
    const thumbnail = imageInfoArray.find(({type}) => type === 1)!.url
    const originalImage = imageInfoArray.find(({type}) => type === 0)!.url
    return {payload: thumbnail, originalImage} as const
}

function convertVideoMessage({payload}: Message) {
    const {snapshotUrl, videoUrl, videoSecond} = payload as VideoPayload
    const duration = `${Math.floor(videoSecond / 60)}:${String(videoSecond % 60).padStart(2, '0')}`
    return {payload: snapshotUrl, videoUrl, duration} as const
}

function convertAudioMessage({payload}: Message) {
    const {url: audioUrl, second} = payload as AudioPayload
    const duration = second >= 60 ? `${Math.floor(second / 60)}'${second % 60}"` : `${second}"`
    return {payload: duration, audioUrl} as const
}

function convertFileMessage({payload}: Message) {
    const {fileUrl, fileName, fileSize} = payload as FilePayload
    const fileType = /.pdf$/i.test(fileName) ? 'PDF' : 'DOCX'
    return {payload: fileName, fileUrl, fileSize: numeral(fileSize).format('0.0b'), fileType} as const
}

function convertCustomMessage({payload}: Message) {
    return {payload: unpackPayload(payload)}
}

export function packetPayload(payload: unknown): CustomPayload {
    return {data: JSON.stringify(payload), description: '', extension: ''}
}

export function unpackPayload(payload: CustomPayload) {
    const {data} = payload
    return JSON.parse(data) as
        | ReturnType<typeof createPayloadForRequestToEndThisConversation>
        | ReturnType<typeof createPayloadForConfirmToEndThisConversation>
        | ReturnType<typeof createPayloadForCancelToEndThisConversation>
        | ReturnType<typeof createPayloadForShareProduct>
        | ReturnType<typeof createPayloadForShareLink>
        | ReturnType<typeof createPayloadForConversationEnded>
        | ReturnType<typeof createPayloadForConversationEndedText>
}

export function createPayloadForRequestToEndThisConversation(orderId: string) {
    return {type: 'requestToEndThisConversation', payload: {orderId}} as const
}

export function createPayloadForConfirmToEndThisConversation(params: { orderId: string, orderType: OrderType, needId: number}) {
    const {orderId, orderType, needId} = params
    return {type: 'confirmToEndThisConversation', payload: {orderId, orderType, needId}} as const
}

export function createPayloadForCancelToEndThisConversation(params: { orderId: string, orderType: OrderType}) {
    const {orderId, orderType} = params
    return {type: 'cancelToEndThisConversation', payload: {orderId, orderType}} as const
}

export function createPayloadForShareProduct(params: {
    productId: string
    productName: string
    productImage: string
    productDescription?: string
}) {
    return {type: 'shareProduct', payload: params} as const
}

export function createPayloadForShareLink(params: {
    title: string
    cover: string
    link: string
    description?: string
}) {
    return {type: 'shareLink', payload: params} as const
}

export function createPayloadForConversationEnded(params: { orderId: string, orderType: OrderType, needId: number}) {
    const {orderId, orderType, needId} = params
    return {type: 'conversationEnded', payload: {orderId, orderType, needId}} as const
}

export function createPayloadForConversationEndedText(orderId: string) {
    return {type: 'conversationEndedText', payload: {orderId}} as const
}