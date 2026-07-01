import type {InjectionKey} from "vue";

export const providerKey: InjectionKey<{
    onPersonalInfoSubmit(): void
}> = Symbol('providerKey')
