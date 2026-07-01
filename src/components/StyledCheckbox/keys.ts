import type {InjectionKey, Ref} from "vue";

export const providerKey: InjectionKey<{
    toggle(value: string): void
    isChecked(value: string): boolean
    disabled: Ref<boolean>
}> = Symbol('providerKey')