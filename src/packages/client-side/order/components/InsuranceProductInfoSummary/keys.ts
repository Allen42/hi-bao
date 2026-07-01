import type {InjectionKey, Ref} from "vue";

export const providerKey: InjectionKey<{
    insuranceCompany: Ref<string>
    productName: Ref<string>
    insuranceType: Ref<string>
}> = Symbol('providerKey')

