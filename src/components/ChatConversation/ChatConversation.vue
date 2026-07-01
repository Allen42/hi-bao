<script setup lang="ts">
import {computed, inject, onMounted, onUnmounted, provide, reactive, ref, nextTick} from "vue";
import ChatMessage from "@/components/ChatMessage/ChatMessage.vue";
import ChatCustomMessage from "@/components/ChatCustomMessage/ChatCustomMessage.vue";
import {convertMessage, fetchMessagesOfConversation, readyForTencentIMService} from "@/services/theTencentIMService";
import TencentCloudChat, {type Message} from "@tencentcloud/chat";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {providerKey, providerKeyOfAllMessages, providerKeyOfEventListener, showPopupKey} from "@/components/ChatConversation/keys";
import type {IMResponse} from "@/types/theTencentIMService";
import {wrapWithThrottleFirst} from "@/services/common";
import EndThisConversationSender from "@/components/EndThisConversation/EndThisConversationSender.vue";
import {EVENT_CHAT_SEND_MESSAGE} from "@/pages/client-side/service-conversation/events";
import PopupRepublish from "@/components/PopupRepublish/PopupRepublish.vue";

defineOptions({options: {virtualHost: true}})

const props = defineProps<{
    conversationId: string
}>()
const popupRepublishRef = ref<InstanceType<typeof PopupRepublish> | null>(null);
const emittery = inject(providerKeyOfEventListener)
const anchorId = ref('')
const scrollIntoView = ref(anchorId.value)
const conversation = reactive<Partial<Awaited<ReturnType<typeof fetchMessagesOfConversation>>>>({})
const allMessages = computed(() => conversation.messages || [])
const mediaMessages = computed(() => conversation.messages?.filter((message): message is Extract<typeof message, {
    type: TencentCloudChat.TYPES.MSG_IMAGE | TencentCloudChat.TYPES.MSG_VIDEO
}> => {
    return message.type === TencentCloudChat.TYPES.MSG_IMAGE || message.type === TencentCloudChat.TYPES.MSG_VIDEO
}) || [])

const loadConversation = wrapWithErrorMessage(async () => {
    Object.assign(conversation, await fetchMessagesOfConversation({
        conversationID: props.conversationId, previousConversation: Object.assign(conversation, {nextReqMessageID: ''})
    }))
    await scrollToBottom()
    const chat = await readyForTencentIMService()
    await chat.setMessageRead({conversationID: props.conversationId})
})

const loadMore = wrapWithErrorMessage(wrapWithThrottleFirst(async () => {
    if (conversation.isCompleted) return
    const {messageId} = conversation.messages?.slice().shift() || {}
    Object.assign(conversation, await fetchMessagesOfConversation({
        conversationID: props.conversationId, previousConversation: conversation
    }))
    await scrollToLastMessage(messageId!)
}))

const onSendingNewMessage = wrapWithErrorMessage(async (event: IMResponse<{ message: Message }>) => {
    const message = convertMessage(event.data.message)
    if (!message) throw new Error('暂不支持该消息类型')
    conversation.messages?.push(message)
    await scrollToBottom()
    uni.$emit(EVENT_CHAT_SEND_MESSAGE)
})

const scrollToLastMessage = async (lastMessageId: string) => {
    await nextTick()
    for (let i = 0; i < 3; i++) {
        scrollIntoView.value = `message_${lastMessageId}`
        await new Promise(resolve => setTimeout(resolve, 100))
    }
}

const scrollToBottom = async () => {
    for (let i = 0; i < 3; i++) {
        anchorId.value = `anchor_${Date.now()}_${Math.floor(Math.random() * 89999 + 10000)}`
        await nextTick()
        scrollIntoView.value = anchorId.value
        await new Promise(resolve => setTimeout(resolve, 100))
    }
}

const showRepublishPopup = () => {
    if (popupRepublishRef.value && typeof popupRepublishRef.value.showPopup === 'function') {
        popupRepublishRef.value.showPopup();
    } else {
        console.warn('PopupRepublish ref or showPopup method not found');
    }
};

provide(showPopupKey, showRepublishPopup);;

provide(providerKey, mediaMessages)
provide(providerKeyOfAllMessages, allMessages)
onMounted(wrapWithErrorMessage(async () => {
    const chat = await readyForTencentIMService()
    chat.on(TencentCloudChat.EVENT.MESSAGE_RECEIVED, loadConversation)
    emittery?.on('sending', onSendingNewMessage)
    await loadConversation()
}))
onUnmounted(async () => {
    const chat = await readyForTencentIMService()
    chat.off(TencentCloudChat.EVENT.MESSAGE_RECEIVED, loadConversation)
    emittery?.off('sending', onSendingNewMessage)
})
</script>

<template>
    <view class="chatConversation">
        <scroll-view class="scrollView" scroll-y :scroll-into-view="scrollIntoView" enable-back-to-top scroll-anchoring v-if="conversation.messages" @scrolltoupper="loadMore">
            <view class="wrapper">
                <view class="noMoreMessages" :hidden="!conversation.isCompleted">没有更多消息啦</view>
                <view class="messages">
                    <template v-for="(message) in conversation.messages" :key="message.messageId">
                        <ChatCustomMessage v-if="message.type === TencentCloudChat.TYPES.MSG_CUSTOM" :id="`message_${message.messageId}`" :message="message"/>
                        <ChatMessage v-else :message="message" :id="`message_${message.messageId}`" />
                    </template>
                </view>
            </view>
            <view class="anchor" :id="anchorId" />
        </scroll-view>
        <EndThisConversationSender />
        <PopupRepublish ref="popupRepublishRef" />
    </view>
</template>

<style scoped>
.chatConversation {
    height: 100%;
    position: relative;
}

.scrollView {
    height: 100%;
    overflow: hidden;
}

.wrapper {
    padding: 24rpx 0;
}

.noMoreMessages {
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
    text-align: center;
    margin-bottom: 16rpx;
}

.anchor {
    height: 1rpx;
}
</style>
