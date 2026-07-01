<script setup lang="ts">
import type {fetchOrderDetail} from "@/services/agent";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import contact from "./contact.svg";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError} from "@/services/common";
import qs from "qs";

const props = defineProps<{
    order: Partial<Pick<Awaited<ReturnType<typeof fetchOrderDetail>>,
        'orderNumber' | 'orderTypeText' | 'createTime' | 'statusText' | 'detailedCreateTime' |
        'isFinished' | 'isClosed' | 'isPendingPayment' | 'isProcessing' | 'isPendingUploadedPolicy' |
        'isDialogueOrder' | 'isServiceOrder' | 'isPurchaseOrder' | 'isContactOperation' | 'userId' | 'referenceId'>>
}>()
const navigateToSessionWindow = wrapWithErrorMessage(async () => {
    if(!props.order.userId) throw new APIError('找不到该代理人ID')
    await uni.navigateTo({url: `/packages/agent-side/transaction/advisory-dialogue/index?${qs.stringify({userId: props.order.userId})}`})
})
</script>

<template>
    <view :class="['orderSummary', {
            finished: order.isFinished,
            closed: order.isClosed,
            pendingPayment: order.isPendingPayment,
            processing: order.isProcessing,
            pendingUploadedPolicy: order.isPendingUploadedPolicy,
            dialogueOrder: order.isDialogueOrder,
            purchaseOrder: order.isPurchaseOrder,
            serviceOrder: order.isServiceOrder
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
                    <StyledButton
                        v-if="order.isContactOperation" @click="navigateToSessionWindow"
                        :icon="contact" block type="default" shape="rectangle" size="small"
                    >立即联系</StyledButton>
                </view>
            </view>
        </view>
    </view>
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
.orderSummary.purchaseOrder .orderTypeText:before{
    background-image: url("./purchaseOrder.svg");
}
.orderSummary.dialogueOrder .orderTypeText:before{
    background-image: url("./dialogueOrder.svg");
}
.orderSummary.serviceOrder .orderTypeText:before{
    background-image: url("./serviceOrder.svg");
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
.orderSummary.pendingPayment .orderStatus,
.orderSummary.pendingUploadedPolicy .orderStatus,
.orderSummary.processing .orderStatus{
    color: #F4992E;
}
.orderCreateTimeAndOperation{
    min-height: 52rpx;
}
.operation {

}
</style>
