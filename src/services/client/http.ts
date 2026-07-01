import type {AxiosInstanceWithAPI} from "@/types/client/http";
import axios, {type AxiosResponse} from "axios";
import {SERVICE_BASE_URL} from "@/configs";
import type {ResponseData} from "@/types/common";
import {APIError, setAxiosInstanceOnEnvironment} from "@/services/common";
import {
    loginByWechatMiniProgramPhoneNumberAuthentication,
    tryToLoginSilentlyByWechatMiniProgram,
    isWechatMiniProgramPhoneNumberAuthenticated,
    silentLoginByWechatMiniProgram
} from "@/services/client";
import {logout} from "@/services/client";

const http: AxiosInstanceWithAPI = axios.create({baseURL: SERVICE_BASE_URL});

http.interceptors.request.use(async function (config) {
    const { withCredentials = true } = config;
    if (!withCredentials) return config;

    let accessToken: string | undefined;

    if (isWechatMiniProgramPhoneNumberAuthenticated()) {
        try {
            const authInfo = await loginByWechatMiniProgramPhoneNumberAuthentication();
            accessToken = authInfo.accessToken;
        } catch (error) {
            console.warn('Failed to get access token from authenticated user, falling back to silent login:', error);
            const guestInfo = await tryToLoginSilentlyByWechatMiniProgram();
            accessToken = guestInfo.accessToken;
        }
    } else {
        const guestInfo = await tryToLoginSilentlyByWechatMiniProgram();
        accessToken = guestInfo.accessToken;
    }

    if (accessToken) {
        Object.assign(config.headers, { token: accessToken });
    }
    return config;
});

http.interceptors.response.use(async function (response: AxiosResponse<ResponseData>) {
    const { data, statusCode, error } = response.data;
    if (statusCode === 1003) {
        await logout();
        return (http as typeof axios)(response.config);
    }
    if (statusCode) throw new APIError(error);
    return data;
});

export const httpWithSilentLoginByWechatMiniProgram: AxiosInstanceWithAPI = axios.create({
    baseURL: SERVICE_BASE_URL,
    timeout: 10000
});

httpWithSilentLoginByWechatMiniProgram.interceptors.request.use(async function (config) {
    const { accessToken } = await silentLoginByWechatMiniProgram();
    Object.assign(config.headers, { token: accessToken });
    return config;
});

httpWithSilentLoginByWechatMiniProgram.interceptors.response.use(async function (response: AxiosResponse<ResponseData>) {
    const { data, statusCode, error } = response.data;
    if (statusCode === 1003 || (statusCode === -1 && error === '他处登录')) {
        await logout();
        return (http as typeof axios)(response.config);
    }
    if (statusCode) throw new APIError(error);
    return data;
});

if (import.meta.env.VITE_APPLICATION_USER_SIDE_TYPE === 'clientSide') setAxiosInstanceOnEnvironment(http);
export default http;