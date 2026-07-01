import type {InjectionKey} from 'vue'

export type CustomerClassification = {
    identifier: symbol
    icon: string
    activeIcon: string
    label: string
    defaultActive?: boolean
}

export const providerKey: InjectionKey<{
    register(customerClassification: CustomerClassification): void
    isActiveClassification(classificationId: symbol): boolean
}> = Symbol('providerKey')