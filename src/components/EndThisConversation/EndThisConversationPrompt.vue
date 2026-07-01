<script setup lang="ts">
import {computed, inject, toValue} from "vue";
import TencentCloudChat from "@tencentcloud/chat";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {
    providerKeyOfAllMessages,
    providerKeyOfC2CConversation,
    providerKeyOfEventListener
} from "@/components/ChatConversation/keys";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {
    createPayloadForCancelToEndThisConversation,
    createPayloadForConfirmToEndThisConversation, type fetchMessagesOfConversation,
    packetPayload,
    readyForTencentIMService
} from "@/services/theTencentIMService";
import {EVENT_CONVERSATION_ENDED} from "@/components/EndThisConversation/events";

const props = defineProps<{
    message: Extract<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number], {type: TencentCloudChat.TYPES.MSG_CUSTOM}>
}>()

const context = inject(providerKeyOfC2CConversation)
const emittery = inject(providerKeyOfEventListener)
const messages = inject(providerKeyOfAllMessages) || []

const responseOfPrompt = computed(() => {
    const index = toValue(messages).findIndex(item => item.messageId === props.message.messageId)
    return toValue(messages).slice(index + 1).find((message): message is Extract<typeof message, {type: TencentCloudChat.TYPES.MSG_CUSTOM}> => {
        return message.type === TencentCloudChat.TYPES.MSG_CUSTOM &&
            (message.payload.type === 'confirmToEndThisConversation' || message.payload.type === 'cancelToEndThisConversation') &&
            props.message.payload.type === 'requestToEndThisConversation' &&
            message.payload.payload.orderId === props.message.payload.payload.orderId
    })
})
const isEnded = computed(() => toValue(responseOfPrompt)?.payload.type === 'confirmToEndThisConversation')
const isCanceled = computed(() => toValue(responseOfPrompt)?.payload.type === 'cancelToEndThisConversation')

const confirmToEndThisConversation = wrapWithErrorMessage(async () => {
    const to = context?.userProfiles.to.userId
    if (!to) throw new Error('缺少目标用户ID')
    const {orderId, orderType, needId} = await context?.queryCurrentDialogueOrder(to)
    await context?.finishCurrentDialogueOrder(to)
    const chat = await readyForTencentIMService()
    const message = chat.createCustomMessage({
        conversationType: TencentCloudChat.TYPES.CONV_C2C, to, payload: packetPayload(createPayloadForConfirmToEndThisConversation({orderId, orderType, needId}))
    })
    emittery?.emit('sending', await chat.sendMessage(message))
    uni.$emit(EVENT_CONVERSATION_ENDED, {orderId, orderType})
})

const cancelToEndThisConversation = wrapWithErrorMessage(async () => {
    const to = context?.userProfiles.to.userId
    if (!to) throw new Error('缺少目标用户ID')
    const {orderId, orderType} = await context?.queryCurrentDialogueOrder(to)
    const chat = await readyForTencentIMService()
    const message = chat.createCustomMessage({
        conversationType: TencentCloudChat.TYPES.CONV_C2C, to, payload: packetPayload(createPayloadForCancelToEndThisConversation({orderId, orderType}))
    })
    emittery?.emit('sending', await chat.sendMessage(message))
})
</script>

<template>
    <view class="endThisConversationPrompt" v-if="message.flow === 'in'">
        <view class="message">是否结束本次会话？</view>
        <view class="operates" v-if="!isEnded && !isCanceled">
            <StyledButton class="cancel" block size="small" @click="cancelToEndThisConversation">否</StyledButton>
            <StyledButton class="confirm" block size="small" type="primary" @click="confirmToEndThisConversation">是</StyledButton>
        </view>
        <StyledButton class="ended" block size="small" type="primary" disabled v-if="isEnded">已结束</StyledButton>
        <StyledButton class="canceled" block size="small" disabled v-if="isCanceled">否</StyledButton>
    </view>
    <view class="endedTips" v-if="isEnded">本次会话已结束</view>
</template>

<style scoped>
.endThisConversationPrompt {
    width: 400rpx;
    padding: 24rpx;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    margin: 16rpx auto;
    border-radius: 20rpx;
    background: white;
    row-gap: 24rpx;
}

.message {
    font-size: 32rpx;
    line-height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
}

.operates {
    display: flex;
    column-gap: 24rpx;
}

.cancel,
.confirm {
    flex: 1;
}

.ended,
.canceled {
    display: block;
    width: 164rpx;
    margin: 0 auto;
}

.endedTips {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    margin: 16rpx 0;
    text-align: center;
}
</style>
