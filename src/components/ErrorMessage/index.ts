export function wrapWithErrorMessage<T extends (this: unknown, ...args: any[]) => any>(fn: T, options?: Omit<NonNullable<Parameters<typeof uni.showToast>[0]>, 'complete' | 'success' | 'fail'>) {
    return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<void> {
        try {
            await fn.apply(this, args)
        } catch (error) {
            if (error instanceof SilentError) return
            if (import.meta.env.DEV) console.error(error)
            const message = error instanceof Error ? error.message : JSON.stringify(error)
            await uni.showToast({title: message, icon: 'none', duration: 2000, ...options})
        }
    }
}

export function wrapWithPendingTime<T extends (this: unknown, ...args: any[]) => any>(fn: T, pendingTimeInMilliseconds: number) {
    return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
        return (await Promise.all([
            fn.apply(this, args),
            new Promise(resolve => setTimeout(resolve, pendingTimeInMilliseconds))
        ])).shift()
    }
}

export const {wrapWithLoadingPrompt, clearAllLoadingPrompts} = (() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    function wrapWithLoadingPrompt<T extends (this: unknown, ...args: any[]) => any>(fn: T, options?: Omit<NonNullable<Parameters<typeof uni.showLoading>[0]>, 'complete' | 'success' | 'fail'> & {
        timeoutInMilliseconds?: number
        pendingTimeInMilliseconds?: number
    }) {
        const {timeoutInMilliseconds = 500, pendingTimeInMilliseconds = 1000, ...rest} = options || {}
        return async function (this: ThisParameterType<T>, ...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
            const task = fn.apply(this, args)
            const symbol = Symbol('timeout')
            const timeout = new Promise<void>((resolve => timers.push(setTimeout(resolve, timeoutInMilliseconds)))).then(() => symbol)
            const race = await Promise.race([task, timeout])
            if (race !== symbol) return race
            await uni.showLoading({mask: true, ...rest})
            return await wrapWithPendingTime(() => task, pendingTimeInMilliseconds)().finally(() => uni.hideLoading())
        }
    }
    function clearAllLoadingPrompts() {
        timers.splice(0, Infinity).forEach(clearTimeout)
        uni.hideLoading()
    }
    return {wrapWithLoadingPrompt, clearAllLoadingPrompts}
})()

export class SilentError extends Error {
    name = 'SilentError'
}