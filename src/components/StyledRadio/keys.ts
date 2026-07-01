import type {InjectionKey, Ref} from "vue";

export const providerKey: InjectionKey<{
    toggle(value: unknown): void
    isChecked(value: unknown): boolean
    disabled: Ref<boolean>
}> = Symbol('providerKey')