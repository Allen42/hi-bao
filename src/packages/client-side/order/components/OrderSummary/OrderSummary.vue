<script setup lang="ts">
import {createTradingOrderForOrder, type fetchOrderDetail} from "@/services/client";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import purse from "./purse.svg";
import contact from "./contact.svg";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError, wrapWithOverrideError} from "@/services/common";
import qs from "qs";
import {ref} from "vue";
import PopupToast from "@/components/PopupToast/PopupToast.vue";

const props = defineProps<{
    order: Partial<Awaited<ReturnType<typeof fetchOrderDetail>>>
}>()
const emit = defineEmits<{
    payment: []
}>()
const popupToast = ref<InstanceType<typeof PopupToast>>()
const navigateToSessionWindow = wrapWithErrorMessage(async () => {
    if(!props.order.agentUserId) throw new APIError('找不到该代理人ID')
    await uni.navigateTo({url: `/packages/client-side/session/conversation-window/index?${qs.stringify({userId: props.order.agentUserId})}`})
})
const toPayment = async () => {
    const paymentOptions = await createTradingOrderForOrder({orderNumber: props.order.orderNumber!})
    await wrapWithOverrideError(async () => await uni.requestPayment(paymentOptions), new APIError('您未完成支付'))()
    await popupToast.value?.show({title: '支付成功', icon: 'success'})
    emit('payment')
}
</script>

<template>
    <view :class="['orderSummary', {
        'finished': order.isFinished,
        'closed': order.isClosed,
        'unpaid': order.isPendingPayment,
        'processing': order.isProcessing,
        'pendingEvaluated': order.isPendingEvaluated,
        'dialogueOrder': order.isDialogueOrder,
        'serviceOrder': order.isServiceOrder
    }]">
        <view class="productInfo">
            <view class="orderNumberAndStatus">
                <view>
                    <label class="orderNumberLabel">关联号</label>
                    <text>{{order.referenceId}}</text>
                </view>
                <text class="orderStatus">{{order.statusText}}</text>
            </view>
            <view class="orderType">
                <label class="orderTypeLabel">订单类型</label>
                <text class="orderTypeText">{{order.orderTypeText}}</text>
            </view>
            <view class="orderCreateTimeAndOperation">
                <view>
                    <label class="createTimeLabel">下单时间</label>{{order.detailedCreateTime}}
                </view>
                <view class="operation">
                    <StyledButton v-if="order.isContactOperation" @click="navigateToSessionWindow"
                        :icon="contact" block type="default" shape="rectangle" size="small"
                    >联系代理人</StyledButton>
                    <StyledButton v-else-if="order.isPaymentOperation" @click="toPayment"
                        :icon="purse" block type="default" shape="rectangle" size="small"
                    >去支付</StyledButton>
                </view>
            </view>
        </view>
    </view>
    <PopupToast ref="popupToast" />
</template>

<style scoped>
.orderSummary {
    display: flex;
    justify-content: space-between;
    font-size: 24rpx;
    padding: 24rpx;
    border-radius: 20rpx;
    background-color: white;
    box-sizing: border-box;
    box-shadow: 0 4rpx 8rpx 0 rgba(0, 0, 0, 0.02);
}
.productInfo {
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
    width: 100%;
}
.orderNumberAndStatus,
.orderCreateTimeAndOperation{
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 24rpx;
    line-height: 36rpx;
}
.orderType {
    display: flex;
    font-size: 24rpx;
    line-height: 36rpx;
}
.orderTypeText{
    display: flex;
    align-items: center;
}
.orderTypeText:before{
    content: '';
    width: 28rpx;
    height: 28rpx;
    margin-right: 4rpx;
    background: no-repeat center / contain;
}
.orderSummary.dialogueOrder .orderTypeText:before{
    background-image: url("bubble.svg");
}
.orderSummary.serviceOrder .orderTypeText:before{
    background-image: url("heart.svg");
}
.orderTypeLabel,
.createTimeLabel,
.orderNumberLabel {
    color: rgba(6, 24, 37, 0.40);
}
.orderTypeLabel:after,
.createTimeLabel:after,
.orderNumberLabel:after {
    content: '：';
}
.orderSummary.finished .orderStatus{
    color: #03CB77;
}

.orderSummary.closed .orderStatus{
    color: rgba(6, 24, 37, 0.40);
}

.orderSummary.pendingEvaluated .orderStatus{
    color: #1C8AD9;
}

.orderSummary.unpaid .orderStatus,
.orderSummary.uploaded .orderStatus,
.orderSummary.processing .orderStatus{
    color: #F4992E;
}
.orderCreateTimeAndOperation{
    min-height: 52rpx;
}
.operation {

}
</style>
