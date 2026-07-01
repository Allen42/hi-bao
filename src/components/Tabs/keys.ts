import type {InjectionKey} from "vue";

export type Panel = {
    panelId: symbol
    label: string
    defaultActive?: boolean
}

export const providerKey: InjectionKey<{
    register(panel: Panel): void
    unregister(panel: Panel): void
    isActivePanel(panel: Panel): boolean
}> = Symbol('provider key')