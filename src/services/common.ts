import axios, {AxiosError, AxiosHeaders, type AxiosInstance} from 'axios';
import qs from 'qs'
import {SERVICE_BASE_URL} from "@/configs";
import type {AxiosInstanceWithAPI, CommonAPI, ResponseData} from "@/types/common";
import type {API} from "@/types/agent/http";

axios.defaults.adapter = async (config) => {
    const {
        baseURL, url, method, headers, data: requestData, params,
        timeout, responseType, validateStatus
    } = config;

    const queryString = params ? qs.stringify(params) : ''

    let request: UniApp.RequestTask | null = null
    const {statusCode, header, data} = await new Promise<UniApp.RequestSuccessCallbackResult>((resolve, reject) => request = uni.request({
        url: `${baseURL}${url}?${queryString}`,
        method: method as UniApp.RequestOptions['method'],
        header: {...headers},
        data: requestData,
        timeout,
        responseType,
        success: resolve,
        fail: reject,
    }))
    const response = {
        data, status: statusCode, headers: AxiosHeaders.from(header), request, statusText: '', config
    }
    if (!statusCode || !validateStatus || validateStatus(statusCode)) return response
    throw new AxiosError(
        'Request failed with status code ' + statusCode,
        [AxiosError.ERR_BAD_REQUEST, AxiosError.ERR_BAD_RESPONSE][Math.floor(statusCode / 100) - 4],
        config,
        request,
        response
    )
};

export class APIError extends Error {
    name = 'APIError'
}

export class AuthenticationError extends Error {
    name = 'AuthenticationError'
}

export class ValidationError extends Error {
    name = 'ValidationError'
}

export function wrapWithStorageCache<T extends (this: unknown, ...args: any[]) => any>(fn: T, storageKey: string) {
    return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
        let cache = uni.getStorageSync<Awaited<ReturnType<T>>>(storageKey)
        if (!cache) uni.setStorageSync(storageKey, cache = await fn.apply(this, args))
        return cache
    }
}

export function wrapWithMemoryCache<T extends (this: unknown, ...args: any[]) => any>(fn: T, options?: Partial<{
    timeoutInMillisecond: number
    isCacheValid(lastParameters: Parameters<T>, currentParameters: Parameters<T>): boolean
}>) {
    const {timeoutInMillisecond = Infinity, isCacheValid = () => true} = options || {}
    let cache: ReturnType<T> | null = null
    let timestamp = 0
    let lastParameters: Parameters<T> | null = null
    return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
        const elapsedTime = Date.now() - timestamp
        if (cache && elapsedTime < timeoutInMillisecond && isCacheValid(lastParameters!, args)) return cache
        cache = await fn.apply(this, args)
        timestamp = Date.now()
        lastParameters = args
        return cache!
    }
}

export function wrapWithSerialization<T extends (this: unknown, ...args: any[]) => any>(fn: T) {
    let promise = Promise.resolve()
    return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
        return promise = promise.then(() => fn.apply(this, args), () => fn.apply(this, args))
    }
}

export function wrapWithErrorPropagation<T extends (this: unknown, ...args: any[]) => any>(fn: T, intervalInMilliseconds = 100) {
    let promise: Promise<any> = Promise.resolve()
    let lastCallTime = 0
    return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
        const isTimeout = Date.now() - lastCallTime > intervalInMilliseconds
        if (isTimeout) promise = Promise.resolve()
        return promise = promise.then(() => fn.apply(this, args)).finally(() => lastCallTime = Date.now())
    }
}

export function wrapWithRateLimitError<T extends (this: unknown, ...args: any[]) => any>(fn: T, options?: Partial<{
    intervalInMilliseconds: number
    message: string
}>) {
    const {intervalInMilliseconds = 1000, message = '操作过于频繁'} = options || {}
    let lastCallTime = 0
    return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
        const isFrequent = Date.now() - lastCallTime <= intervalInMilliseconds
        lastCallTime = Date.now()
        if (isFrequent) throw new APIError(message)
        return await fn.apply(this, args)
    }
}

export function debounce<T extends (this: unknown, ...args: any[]) => any>(fn: T, options?: Partial<{
    intervalInMilliseconds: number
}>) {
    const {intervalInMilliseconds = 50} = options || {}
    let timer: ReturnType<typeof setTimeout> = 0
    return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<void> {
        clearTimeout(timer)
        await new Promise(resolve => timer = setTimeout(resolve, intervalInMilliseconds))
        await fn.apply(this, args)
    }
}

export function wrapWithThrottleFirst<T extends (this: unknown, ...args: any[]) => any>(fn: T) {
    let lock = false
    return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<void> {
        if (lock) return
        lock = true
        await fn.apply(this, args).finally(() => lock = false)
    }
}

export function wrapWithOverrideError<T extends (this: unknown, ...args: any[]) => any>(fn: T, error: unknown) {
    return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
        try {
            return await fn.apply(this, args)
        } catch {
            throw error
        }
    }
}

export async function uploadFile(filePath: string) {
    const {data: json} = await uni.uploadFile({url: `${SERVICE_BASE_URL}/service/upload`, filePath, name: 'file', timeout: 5 * 60 * 1000})
    const {statusCode, error, data} = JSON.parse(json) as ResponseData<{
        /** 网络文件地址 */
        url: string
    }>
    if (statusCode) throw new APIError(error)
    return data.url
}

export async function tryToUploadFile(src: string) {
    const isNetworkResource = /^https?:\/\//.test(src) && !src.startsWith('http://tmp/')
    if (isNetworkResource) return src
    return uploadFile(src)
}

export async function submitSuggestionAndFeedback(params: {
    selectOption: string,
    suggestion: string
}) {
    const http = await getAxiosInstanceOnEnvironment() as AxiosInstanceWithAPI<CommonAPI>
    const {selectOption, suggestion} = params
    await http.post('/service/feedback', {type: selectOption, detail: suggestion})
}

export const {getAxiosInstanceOnEnvironment, setAxiosInstanceOnEnvironment} = (() => {
    let resolve: ((instance: unknown) => void) = () => {}
    const resolved = new Promise<unknown>(_resolve => resolve = _resolve)
    const getAxiosInstanceOnEnvironment = async () => await resolved as AxiosInstance
    const setAxiosInstanceOnEnvironment = resolve
    return {getAxiosInstanceOnEnvironment, setAxiosInstanceOnEnvironment}
})()

export function getModifiedProperties<T extends { [key: string]: unknown }>(originObject: T, newObject: T): Partial<T> {
    const originEntries = Object.entries(originObject) as Array<[keyof T, unknown]>
    const modifiedEntries = originEntries.filter(([key, value]) => {
        return typeof value !== 'object' ? newObject[key] !== value : true
    })
    return Object.fromEntries(modifiedEntries) as Partial<T>
}

export async function fetchOfficialAccountInfo() {
    const http = await getAxiosInstanceOnEnvironment() as AxiosInstanceWithAPI<CommonAPI>
    const response = await http.post('/mp/info')
    const { subscribe } = response
    const isSubscribed = subscribe === 1
    return isSubscribed
}

export async function submitSuggestionAndFeedbackV2(params: API['/service/feedback_v2']['params']) {
    const {
        msg, imgs, description, phone, process_mode, contact
    } = params
    const img_url = imgs ? await Promise.all(imgs.split(';').map(uploadFile)) : []
    const http = await getAxiosInstanceOnEnvironment() as AxiosInstanceWithAPI<CommonAPI>
    await http.post('/service/feedback_v2', {msg, imgs: img_url.join(';'), description, phone, process_mode, contact})
}
