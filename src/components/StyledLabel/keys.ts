import type {InjectionKey} from "vue";

export const providerKey: InjectionKey<{click?(): void}> = Symbol('providerKey')