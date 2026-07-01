import type {InjectionKey, Ref} from "vue";

export const keyOfKeyword: InjectionKey<Ref<string | undefined>> = Symbol('keyOfKeyword')