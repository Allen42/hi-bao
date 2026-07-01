import type {InjectionKey, Ref} from "vue";

export const providerKey: InjectionKey<{
    isModifying: Ref<boolean>
}> = Symbol('providerKey')