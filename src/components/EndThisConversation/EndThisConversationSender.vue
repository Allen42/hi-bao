<script setup lang="ts">
import {computed, inject, onMounted, onUnmounted, ref, toValue} from "vue";
import TencentCloudChat from "@tencentcloud/chat";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {
    providerKeyOfAllMessages,
    providerKeyOfC2CConversation,
    providerKeyOfEventListener
} from "@/components/ChatConversation/keys";
import {
    packetPayload,
    readyForTencentIMService,
    createPayloadForConversationEnded,
    createPayloadForConversationEndedText,
    createPayloadForConfirmToEndThisConversation
} from "@/services/theTencentIMService";
import {APIError} from "@/services/common";
import {EVENT_CONVERSATION_ENDED} from "@/components/EndThisConversation/events";

const emittery = inject(providerKeyOfEventListener)
const context = inject(providerKeyOfC2CConversation)
const allMessages = inject(providerKeyOfAllMessages) || []

const isDialogueOrderCreated = ref(false)
const lastRequestOfEndThisConversation = computed(() => {
    return toValue(allMessages).slice().reverse().find(message => (
        message.type === TencentCloudChat.TYPES.MSG_CUSTOM && message.payload.type === 'requestToEndThisConversation'
    ))
})
const hasUnresponsiveRequest = computed(() => {
    const target = toValue(lastRequestOfEndThisConversation)
    if (!target) return false
    return !toValue(allMessages).slice(toValue(allMessages).indexOf(target) + 1).some(((message) => {
        return message.type === TencentCloudChat.TYPES.MSG_CUSTOM && (
            message.payload.type === 'confirmToEndThisConversation' || message.payload.type === 'cancelToEndThisConversation'
        )
    }))
})

const sendRequestOfEndThisConversation = wrapWithErrorMessage(async () => {
    if (toValue(hasUnresponsiveRequest)) {}
    const to = context?.userProfiles.to.userId
    if (!to) throw new Error('缺少目标用户ID')

    try {
        const {orderId, orderType, needId} = await context?.queryCurrentDialogueOrder(to)

        await context?.finishCurrentDialogueOrder(to)
        uni.setStorageSync('orderId', orderId);
        const chat = await readyForTencentIMService()
        const message = chat.createCustomMessage({
            conversationType: TencentCloudChat.TYPES.CONV_C2C,
            to,
            payload: packetPayload(createPayloadForConversationEnded({ orderId, orderType, needId }))
        })
        emittery?.emit('sending', await chat.sendMessage(message))

        const messageToAgent = chat.createCustomMessage({
            conversationType: TencentCloudChat.TYPES.CONV_C2C,
            to,
            payload: packetPayload(createPayloadForConversationEndedText(orderId))
        })

        const sentMessageToAgent = await chat.sendMessage(messageToAgent)
        emittery?.emit('sending', sentMessageToAgent)

        const messageToAgent2 = chat.createCustomMessage({
            conversationType: TencentCloudChat.TYPES.CONV_C2C,
            to,
            payload: packetPayload(createPayloadForConfirmToEndThisConversation({orderId, orderType, needId}))
        })
        const result2 = await chat.sendMessage(messageToAgent2)
        emittery?.emit('sending', result2)
        console.log("messageToAgent2", messageToAgent2)

        uni.$emit(EVENT_CONVERSATION_ENDED, { orderId, orderType })
        isDialogueOrderCreated.value = false
    } catch (error) {
        console.error('结束会话失败:', error)
    }
})

const loadData = wrapWithErrorMessage(async () => {
    const userId = context?.userProfiles.to.userId
    if (!userId) throw new Error('缺少目标用户ID')
    try {
        await context?.queryCurrentDialogueOrder(userId)
        isDialogueOrderCreated.value = true
    } catch (error) {
        if (!(error instanceof APIError)) throw error
        isDialogueOrderCreated.value = false
    }
})

onMounted(async () => {
    emittery?.on('sending', loadData)
    await loadData()
    const chat = await readyForTencentIMService()
    chat.on(TencentCloudChat.EVENT.MESSAGE_RECEIVED, loadData)
})
onUnmounted(async () => {
    emittery?.off('sending', loadData)
    const chat = await readyForTencentIMService()
    chat.off(TencentCloudChat.EVENT.MESSAGE_RECEIVED, loadData)
})
</script>

<template>
    <button class="endThisConversationSender" :hidden="!isDialogueOrderCreated" @click="sendRequestOfEndThisConversation">结束本次会话</button>
</template>

<style scoped>
.endThisConversationSender {
    display: block;
    height: 60rpx;
    padding: 0 16rpx 0 24rpx;
    border-radius: 30rpx 0 0 30rpx;
    background: rgba(6, 24, 37, 0.60);
    font-size: 28rpx;
    line-height: 60rpx;
    color: rgba(255, 255, 255, 0.85);
    position: absolute;
    top: 32rpx;
    right: 0;
    z-index: 1;
    animation: slideInLeft 300ms;
}

@keyframes slideInLeft {
    from {
        transform: translateX(100%);
    }
    to {
        transform: translateX(0);
    }
}
</style>