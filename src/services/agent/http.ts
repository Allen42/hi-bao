import type {AxiosInstanceWithAPI} from "@/types/agent/http";
import axios, {type AxiosResponse} from "axios";
import {SERVICE_BASE_URL} from "@/configs";
import type {ResponseData} from "@/types/common";
import {
    loginByWechatMiniProgramPhoneNumberAuthentication,
    logout,
} from "@/services/agent/index";
import {APIError, setAxiosInstanceOnEnvironment} from "@/services/common";

const http: AxiosInstanceWithAPI = axios.create({baseURL: SERVICE_BASE_URL});

http.interceptors.request.use(async function (config) {
    const {withCredentials = true} = config;
    if (!withCredentials) return config;

    try {
        const storedUserInfo = await loginByWechatMiniProgramPhoneNumberAuthentication.getCachedUserInfo();
        if (storedUserInfo && storedUserInfo.accessToken) {
            Object.assign(config.headers, { token: storedUserInfo.accessToken });
            return config;
        }
    } catch (e) {
    }
    try {
        const silentLoginResult = await loginByWechatMiniProgramPhoneNumberAuthentication.silent();
        if (silentLoginResult && silentLoginResult.accessToken) {
            Object.assign(config.headers, { token: silentLoginResult.accessToken });
            return config;
        }
    } catch (loginError) {
        console.error("Silent login failed:", loginError);
    }
    return config;
});

http.interceptors.response.use(
    async function (response: AxiosResponse<ResponseData>) {
        const { data, statusCode, error } = response.data;
        if (statusCode === 1003 || (statusCode === -1 && error === '他处登录')) {
            await logout();
        }
        if (statusCode) {
            throw new APIError(error);
        }
        return data;
    },
);

if (import.meta.env.VITE_APPLICATION_USER_SIDE_TYPE === 'agentSide') setAxiosInstanceOnEnvironment(http);
export default http;