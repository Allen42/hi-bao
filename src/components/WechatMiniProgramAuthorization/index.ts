import {SilentError} from "@/components/ErrorMessage";
import {wrapWithOverrideError} from "@/services/common";

export function wrapWithAuthorizationPrompt<T extends (this: unknown, ...args: any[]) => any>(fn: T, options?: Parameters<typeof uni.showModal>[0]) {
    return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
        const timestamp = Date.now()
        try {
            return await fn.apply(this, args)
        } catch (error) {
            const isDeniedByUserOperation = Date.now() - timestamp > 1200
            if (isDeniedByUserOperation) throw error
            const {confirm} = await uni.showModal({content: '后续操作需要开启设备接口权限，是否去设置页授权？', ...options})
            if (!confirm) throw new SilentError('您已拒绝授权')
            await uni.openSetting()
            return await wrapWithOverrideError(fn, new SilentError('您未同意授权')).apply(this, args)
        }
    }
}