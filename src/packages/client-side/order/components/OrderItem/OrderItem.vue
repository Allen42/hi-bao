<script setup lang="ts">
import qs from 'qs'
import {ref} from "vue";
import {
    createTradingOrderForOrder,
    fetchOrdersOfClient
} from "@/services/client";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import contact from './contact.svg'
import evaluate from './evaluate.svg'
import purse from './purse.svg'
import isEmptyPicture from './isEmptyPicture.svg'
import {APIError, wrapWithOverrideError} from "@/services/common";
import PopupToast from "@/components/PopupToast/PopupToast.vue";

const props = defineProps<{
    order: Awaited<ReturnType<typeof fetchOrdersOfClient>>['orders'][number]
}>()
const emit = defineEmits<{
    payment: []
}>()
const popupToast = ref<InstanceType<typeof PopupToast>>()

const toPayment = async () => {
    const paymentOptions = await createTradingOrderForOrder({orderNumber: props.order.orderNumber})
    await wrapWithOverrideError(async () => await uni.requestPayment(paymentOptions), new APIError('您未完成支付'))()
    await popupToast.value?.show({title: '支付成功', icon: 'success'})
    emit('payment')
}
const toOrderDetail = async () => {
    const {eventChannel} = await uni.navigateTo({url: `/packages/client-side/order/client-order-detail/index?${qs.stringify({orderNumber: props.order.orderNumber})}`})
    eventChannel.on('payment', () => emit('payment'))
}
</script>

<template>
    <view class="layout">
        <view :class="['orderItem', {
            'finished': order.isFinished,
            'closed': order.isClosed,
            'pendingPayment': order.isPendingPayment,
            'processing': order.isProcessing,
            'pendingUploadedPolicy': order.isPendingUploadedPolicy,
            'pendingEvaluated': order.statusText === '待评价',
            'dialogueOrder': order.isDialogueOrder,
            'serviceOrder': order.isServiceOrder,
            'purchaseOrder': order.isPurchaseOrder
        }]" @click="toOrderDetail">
            <view class="header">
                <text class="orderNumber">订单编号：{{order.orderNumber}}</text>
                <text class="createTime">{{order.createTime}}</text>
            </view>
            <view class="main">
                <view class="productInfo">
                    <image class="productCover" :src="order.productCover || isEmptyPicture" />
                    <view class="summary">
                        <view class="primaryInfo">
                            <text class="productName">{{order.productName}}</text>
                            <text class="orderStatus">{{order.statusText}}</text>
                        </view>
                        <view class="secondaryInfo">
                            <text class="agentName">代理人：{{order.agentName}}</text>
                        </view>
                        <view class="orderOperation">
                            <text class="orderType">
                                {{order.orderTypeText}}
                                <text v-if="order.isPurchaseOrder">{{order.productAmount}}</text>
                            </text>
                            <view class="operation">
                                <StyledButton
                                    v-if="order.isPaymentOperation" @tap.stop="toPayment"
                                    :icon="purse" block type="default" shape="rectangle" size="small"
                                >去支付</StyledButton>
                                <navigator v-else-if="order.isEvaluationOperation" @click.stop :url="`/packages/client-side/order/client-order-detail/index?${qs.stringify({orderNumber: order.orderNumber, evaluate: 'true'})}`">
                                    <StyledButton :icon="evaluate" block type="default" shape="rectangle" size="small">去评价</StyledButton>
                                </navigator>
                                <navigator v-else-if="order.isContactOperation" @click.stop :url="`/packages/client-side/session/conversation-window/index?${qs.stringify({userId: order.agentUserId})}`">
                                    <StyledButton :icon="contact" block type="default" shape="rectangle" size="small">联系代理人</StyledButton>
                                </navigator>
                            </view>
                        </view>
                    </view>
                </view>
            </view>
        </view>
    </view>
    <PopupToast ref="popupToast" />
</template>

<style scoped>
.layout {
    padding: 0 24rpx;
    box-sizing: border-box;
}
.orderItem {
    display: flex;
    flex-direction: column;
    row-gap: 20rpx;
    background-color: white;
    border-radius: 20rpx;
    padding: 24rpx;
    box-sizing: border-box;
}
.header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
.main {
    display: flex;
    column-gap: 20rpx;
}
.productInfo {
    flex: 1;
    display: flex;
    align-items: center;
    column-gap: 20rpx;
}
.productCover {
    width: 140rpx;
    height: 140rpx;
    border-radius: 20rpx;
    background: lightgray;
}
.summary {
    flex: 1;
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
}
.primaryInfo {
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.productName {
    flex: 1;
    width: 0;
    font-size: 28rpx;
    line-height: 44rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.orderStatus{
    line-height: 36rpx;
    font-size: 24rpx;
    max-width: max-content;
}
.orderItem.finished .orderStatus{
    color: #03CB77;
}
.orderItem.closed .orderStatus{
    color: rgba(6, 24, 37, 0.40);
}
.orderItem.pendingPayment .orderStatus,
.orderItem.pendingUploadedPolicy .orderStatus,
.orderItem.processing .orderStatus{
    color: #F4992E;
}
.orderItem.pendingEvaluated .orderStatus{
    color: #1C8AD9;
}
.secondaryInfo {
    min-height: 36rpx;
}
.agentName{
    display: block;
    width: 498rpx;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.orderOperation {
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.orderType{
    display: flex;
    align-items: center;
    font-size: 24rpx;
    line-height: 36rpx;
}
.orderType:before{
    content: '';
    display: none;
    width: 28rpx;
    height: 28rpx;
    margin-right: 4rpx;
    background: no-repeat center / contain;
}
.orderItem.dialogueOrder .orderType:before{
    display: block;
    background-image: url("bubble.svg");
}
.orderItem.serviceOrder .orderType:before{
    display: block;
    background-image: url("heart.svg");
}
.orderItem.purchaseOrder .orderType:before{
    display: block;
    background-image: url("shoppingBag.svg");
}
.operation {

}
</style>
