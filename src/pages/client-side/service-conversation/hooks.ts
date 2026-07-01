import {onMounted, onUnmounted, ref} from "vue";
import {readyForTencentIMService} from "@/services/theTencentIMService";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import TencentCloudChat from "@tencentcloud/chat";
import {onShow} from "@dcloudio/uni-app";
import {tryToLoginTencentIMService} from "@/services/client";

export function useTotalMessageUnreadCount() {
    const unreadCount = ref(0)
    const refreshChatUnreadCount = async () => {
        const chat = await readyForTencentIMService()
        unreadCount.value = chat.getTotalUnreadMessageCount()
        return refreshChatUnreadCount
    }
    onMounted(wrapWithErrorMessage(async () => {
        await tryToLoginTencentIMService()
        const chat = await readyForTencentIMService()
        chat.on(TencentCloudChat.EVENT.TOTAL_UNREAD_MESSAGE_COUNT_UPDATED, await refreshChatUnreadCount())
    }))
    onUnmounted(wrapWithErrorMessage(async () => {
        const chat = await readyForTencentIMService()
        chat.off(TencentCloudChat.EVENT.TOTAL_UNREAD_MESSAGE_COUNT_UPDATED, refreshChatUnreadCount)
    }))
    return unreadCount
}

export function useTotalMessageUnreadCountDecorationTabBar() {
    const refreshChatUnreadCount = async () => {
        const chat = await readyForTencentIMService()
        const unreadCount = chat.getTotalUnreadMessageCount()
        try {
            if(unreadCount === 0) await uni.removeTabBarBadge({index: 2})
            else await uni.setTabBarBadge({index: 2, text: String(unreadCount)})
        } catch {}
    }
    onShow(refreshChatUnreadCount)
    onMounted(wrapWithErrorMessage(async () => {
        await tryToLoginTencentIMService()
        const chat = await readyForTencentIMService()
        chat.on(TencentCloudChat.EVENT.TOTAL_UNREAD_MESSAGE_COUNT_UPDATED, refreshChatUnreadCount)
    }))
    onUnmounted(wrapWithErrorMessage(async () => {
        const chat = await readyForTencentIMService()
        chat.off(TencentCloudChat.EVENT.TOTAL_UNREAD_MESSAGE_COUNT_UPDATED, refreshChatUnreadCount)
    }))
}

