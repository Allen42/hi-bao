import type {InjectionKey, Ref} from "vue";
import type {MembershipType} from "@/types/common";

export const providerKey: InjectionKey<{
    activeMembershipType: Ref<MembershipType>
    changeActiveMembershipType(value: MembershipType): void
}> = Symbol('providerKey')