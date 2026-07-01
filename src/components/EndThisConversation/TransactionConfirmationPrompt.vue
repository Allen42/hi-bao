<script setup lang="ts">
import {onMounted, onUnmounted, ref} from "vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {EVENT_CONVERSATION_ENDED} from "@/components/EndThisConversation/events";
import PopupContainer from "@/components/PopupContainer/PopupContainer.vue";
import {convertMessage, readyForTencentIMService} from "@/services/theTencentIMService";
import TencentCloudChat, {type Message} from "@tencentcloud/chat";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import PopupUploadPolicy from "@/components/AgentSide/PopupUploadPolicy/PopupUploadPolicy.vue";
import {OrderType} from "@/types/common";
import {closeUserNeed} from "@/services/client";

const popupContainer = ref<InstanceType<typeof PopupContainer>>()
const popupUploadPolicy = ref<InstanceType<typeof PopupUploadPolicy>>()
const currentMessage = ref<any>(null)

const onMessageReceived = wrapWithErrorMessage(async (event: {data: [message: Message]}) => {
    const message = convertMessage(event.data[0])

    console.log(message, 'message')
    if (!message || message.type !== TencentCloudChat.TYPES.MSG_CUSTOM || message.payload.type !== 'confirmToEndThisConversation') return
    // if(message.payload.payload.orderType !== OrderType.Service) return
    currentMessage.value = message
    const confirm = await popupContainer.value?.show()
    if (!confirm) return
    popupUploadPolicy.value?.show(message.payload.payload.orderId)
})

const onConversationEnded = wrapWithErrorMessage(async (payload: {orderId: string, orderType: OrderType}) => {
    // if(payload.orderType !== OrderType.Service) return
    const confirm = await popupContainer.value?.show()
    if (!confirm) return
    popupUploadPolicy.value?.show(payload.orderId)
})

onMounted(async () => {
    const chat = await readyForTencentIMService()
    chat.on(TencentCloudChat.EVENT.MESSAGE_RECEIVED, onMessageReceived)
    uni.$on(EVENT_CONVERSATION_ENDED, onConversationEnded)
})
onUnmounted(async () => {
    const chat = await readyForTencentIMService()
    chat.off(TencentCloudChat.EVENT.MESSAGE_RECEIVED, onMessageReceived)
    uni.$off(EVENT_CONVERSATION_ENDED, onConversationEnded)
})

const confirmToEndThisConversation = wrapWithErrorMessage(async () => {
    const messageToUse = currentMessage.value
    if(!messageToUse) return popupContainer.value?.hide(true)
    const payloadData = messageToUse.payload.payload;
    const orderId = 'orderId' in payloadData ? payloadData.orderId : uni.getStorageSync('orderId');
    if (orderId) {
        const needId = 'needId' in payloadData ? payloadData.needId : undefined;
        if (needId) {
            await closeUserNeedOrder(5, needId);
        }
    }
    popupContainer.value?.hide(true)
})

const cancelToEndThisConversation = wrapWithErrorMessage(async () => {
    const messageToUse = currentMessage.value
    if(!messageToUse) return popupContainer.value?.hide()
    const payloadData = messageToUse.payload.payload;
    if (payloadData) {
        const needId = 'needId' in payloadData ? payloadData.needId : undefined;
        if (needId) {
            await closeUserNeedOrder(4, needId);
        }
    } else {
        console.warn('showRepublishPopup not found');
    }
    popupContainer.value?.hide()
})

const closeUserNeedOrder = async (status: number, needId?: number) => {
    if (needId) {
        await closeUserNeed({need_id: needId, status});
    }
}
</script>

<template>
    <PopupContainer ref="popupContainer">
        <view class="transactionConfirmationPrompt">
            <view class="message">本次服务已结束，请确认是否成功交易</view>
            <view class="operates">
                <StyledButton class="cancel" block size="small" @click="cancelToEndThisConversation">否</StyledButton>
                <StyledButton class="confirm" block size="small" type="primary" @click="confirmToEndThisConversation">是</StyledButton>
            </view>
        </view>
    </PopupContainer>
    <PopupUploadPolicy ref="popupUploadPolicy" :is-conversation="true"/>
</template>

<style scoped>
.transactionConfirmationPrompt {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 0;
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
</style>
