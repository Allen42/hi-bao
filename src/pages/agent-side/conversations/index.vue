<script setup lang="ts">
import {onMounted, onUnmounted, reactive, ref} from "vue";
import TencentCloudChat from "@tencentcloud/chat";
import MessageSubscriptionEntry from "@/components/MessageSubscriptionEntry/MessageSubscriptionEntry.vue";
import SystematicNotification from "@/components/SystematicNotification/SystematicNotification.vue";
import {fetchChatConversations, tryToLoginTencentIMService, fetchNotification} from "@/services/agent";
import ChatConversationEntry from "@/components/AgentSide/ChatConversationEntry/ChatConversationEntry.vue";
import EndLine from "@/components/EndLine/EndLine.vue";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {readyForTencentIMService} from "@/services/theTencentIMService";
import {EVENT_CHAT_SEND_MESSAGE} from "@/pages/client-side/service-conversation/events";
import {onShow} from "@dcloudio/uni-app"

const chatConversations = reactive<Awaited<ReturnType<typeof fetchChatConversations>>>([])
const systematicNotification = ref('系统通知')
const systematicNotificationLink = ref('')

const refreshChatConversations = wrapWithErrorMessage(async () => {
    chatConversations.splice(0, Infinity, ...await fetchChatConversations())
})

onMounted(wrapWithLoadingPrompt(refreshChatConversations, {title: '会话列表加载中', timeoutInMilliseconds: 1500}))
onMounted(wrapWithErrorMessage(async () => {
    await tryToLoginTencentIMService()
    const chat = await readyForTencentIMService()
    uni.$on(EVENT_CHAT_SEND_MESSAGE, refreshChatConversations)
    chat.on(TencentCloudChat.EVENT.MESSAGE_RECEIVED, refreshChatConversations)
    chat.on(TencentCloudChat.EVENT.TOTAL_UNREAD_MESSAGE_COUNT_UPDATED, refreshChatConversations)
}))
onUnmounted(wrapWithErrorMessage(async () => {
    const chat = await readyForTencentIMService()
    uni.$off(EVENT_CHAT_SEND_MESSAGE, refreshChatConversations)
    chat.off(TencentCloudChat.EVENT.MESSAGE_RECEIVED, refreshChatConversations)
    chat.off(TencentCloudChat.EVENT.TOTAL_UNREAD_MESSAGE_COUNT_UPDATED, refreshChatConversations)
}))
onShow(async () => {
    const { message, link } = await fetchNotification()
    systematicNotification.value = message
    systematicNotificationLink.value = link
})
const articleUrl = ref(`/packages/common/webView/index?url=${encodeURIComponent("https://mp.weixin.qq.com/s/1kio4eG-e5jmYfqUVnUtXA")}`)
const goFollow = () => {
    uni.navigateTo({
        url: `/packages/common/webView/index?url=${encodeURIComponent(systematicNotificationLink.value)}`
    })
}
</script>

<template>
    <view class="conversations">
        <NavigationBar disabled>消息列表</NavigationBar>
        <MessageSubscriptionEntry class="messageSubscriptionEntry"  :url="articleUrl" />
        <SystematicNotification class="systematicNotification" v-if="systematicNotification" @close="systematicNotification = ''">
            {{systematicNotification}}。<text class="experience" @click="goFollow">立即体验</text><image class="experienceArrow" src="./arrow.svg" /></SystematicNotification>
        <scroll-view class="scrollView" scroll-y>
            <view class="wrapper">
                <view class="chatConversationEntries">
                    <ChatConversationEntry v-for="(chatConversation) in chatConversations" :key="chatConversation.conversationId" :chat-conversation="chatConversation" />
                </view>
                <EndLine />
            </view>
        </scroll-view>
    </view>
</template>

<style scoped>
.conversations {
    height: 100%;
    background: url("./background.png") center top / 100% auto no-repeat;
    display: flex;
    flex-direction: column;
}

.messageSubscriptionEntry {
    display: block;
    margin-top: 20rpx;
}

.systematicNotification {
    display: block;
    margin-top: 24rpx;
}

.scrollView {
    flex: 1;
    overflow: hidden;
    margin-top: 16rpx;
}

.wrapper {
    min-height: 100%;
    display: flex;
    flex-direction: column;
}

.chatConversationEntries {
    flex: 1;
    padding-bottom: 16rpx;
}

.experience {
    color: #06C6D6;
}

.experienceArrow {
    width: 36rpx;
    height: 36rpx;
    flex-shrink: 0;
    vertical-align: middle;
}
</style>
