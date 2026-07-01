<script setup lang="ts">
import TencentCloudChat from "@tencentcloud/chat";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {
    type fetchMessagesOfConversation,
} from "@/services/theTencentIMService";
import qs from 'qs'
import {inject} from 'vue';
import { showPopupKey } from "@/components/ChatConversation/keys";
import { closeUserNeed } from "@/services/client/index"

const props =  defineProps<{
    message: Extract<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number], {type: TencentCloudChat.TYPES.MSG_CUSTOM}>
}>()

const showRepublishPopup = inject<(message?: string) => void>(showPopupKey);

const confirmToEndThisConversation = wrapWithErrorMessage(async () => {
    const payloadData = props.message.payload.payload;
    const orderId = 'orderId' in payloadData ? payloadData.orderId : uni.getStorageSync('orderId');
    if (orderId) {
        const needId = 'needId' in payloadData ? payloadData.needId : undefined;
        if (needId) {
            await closeUserNeedOrder(5, needId);
        }
        await uni.navigateTo({
            url: `/packages/client-side/order/client-order-detail/index?${qs.stringify({ orderNumber: orderId })}`
        });
    }
})

const cancelToEndThisConversation = wrapWithErrorMessage(async () => {
    const payloadData = props.message.payload.payload;
    if (showRepublishPopup) {
        const needId = 'needId' in payloadData ? payloadData.needId : undefined;
        if (needId) {
            await closeUserNeedOrder(4, needId);
        }
        showRepublishPopup();
    } else {
        console.warn('showRepublishPopup not found');
    }
})

const closeUserNeedOrder = async (status: number, needId?: number) => {
    if (needId) {
        await closeUserNeed({need_id: needId, status});
    }
}
</script>

<template>
    <view class="endThisConversationPrompt">
        <view class="message">本次服务结束，请您确认是否成功交易。若交易未成功，您可以选再次发布需求，苔友汇将为您匹配合适的代理人。</view>
        <view class="operates">
            <StyledButton class="cancel" block size="small" @click="cancelToEndThisConversation">否</StyledButton>
            <StyledButton class="confirm" block size="small" type="primary" @click="confirmToEndThisConversation">是</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.endThisConversationPrompt {
    width: 560rpx;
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

.cancel.cancel :deep(button),
.confirm.confirm :deep(button) {
    border-radius: 12rpx;
}
</style>
