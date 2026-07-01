import type {InjectionKey, ComputedRef, DefineProps, Ref} from "vue";
import type Emittery from "emittery";
import {fetchMessagesOfConversation} from "@/services/theTencentIMService";
import TencentCloudChat from "@tencentcloud/chat";
import type {OrderType} from "@/types/common";

type MediaMessage = Extract<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number], {
    type: TencentCloudChat.TYPES.MSG_IMAGE | TencentCloudChat.TYPES.MSG_VIDEO
}>

export const providerKey: InjectionKey<ComputedRef<MediaMessage[]>> = Symbol('providerKey')

export const providerKeyOfC2CConversation: InjectionKey<DefineProps<{
    queryCurrentDialogueOrder: (userId: string) => Promise<{orderId: string, orderType: OrderType, needId: number}>
    finishCurrentDialogueOrder: (userId: string) => Promise<void>
    userProfiles: Record<'from' | 'to', {
        userId: string
        nickname: string
        avatar: string,
        u_id?: string | number
        a_id?: string | number
    }>
}, never>> = Symbol('providerKeyOfC2CConversation')

export const providerKeyOfEventListener: InjectionKey<Emittery> = Symbol('providerKeyOfEventListener')

export const providerKeyOfAllMessages: InjectionKey<Ref<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages']>> = Symbol('providerKeyOfAllMessages')

export const showPopupKey = Symbol('showRepublishPopup');