import type {InjectionKey} from 'vue'

export type ShareInfo = Partial<{
    title: string
    subtitle: string
    path: string
    desc: string
    imageUrl: string
}>

export const providerKey: InjectionKey<{
    setShareInfo(shareInfo: ShareInfo): void
}> = Symbol('providerKey')
