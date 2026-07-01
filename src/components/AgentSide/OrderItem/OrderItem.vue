<script setup lang="ts">
import qs from 'qs'
import {fetchOrdersOfAgent} from "@/services/agent";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import contact from './contact.svg'
import viewPolicy from './viewPolicy.svg'
import toUpload from './toUpload.svg'
import isEmptyPicture from './isEmptyPicture.svg'
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError} from "@/services/common";

const props = defineProps<{
    order: Awaited<ReturnType<typeof fetchOrdersOfAgent>>['orders'][number]
}>()
const navigateToSessionWindow = wrapWithErrorMessage(async () => {
    if(!props.order.userId) throw new APIError('找不到该代理人ID')
    await uni.navigateTo({url: `/packages/agent-side/transaction/advisory-dialogue/index?${qs.stringify({userId: props.order.userId})}`})
})
</script>

<template>
    <view class="layout">
        <navigator :url="`/packages/agent-side/order/agent-order-detail/index?${qs.stringify({orderNumber: order.orderNumber})}`">
            <view :class="['orderItem', {
                'finished': order.isFinished,
                'closed': order.isClosed,
                'pendingPayment': order.isPendingPayment,
                'processing': order.isProcessing,
                'pendingUploadedPolicy': order.isPendingUploadedPolicy,
                'dialogueOrder': order.isDialogueOrder,
                'serviceOrder': order.isServiceOrder,
                'purchaseOrder': order.isPurchaseOrder
            }]">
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
                                <text class="customerName">客户：{{order.customerName}}</text>
                            </view>
                            <view class="orderOperation">
                                <text class="orderType">{{order.orderTypeText}}</text>
                                <view class="operation">
                                    <StyledButton
                                        v-if="order.isUploadPolicyOperation" :icon="toUpload"
                                        block type="default" shape="rectangle" size="small"
                                    >上传保单</StyledButton>
                                    <StyledButton
                                        v-else-if="order.isContactOperation" @tap.stop="navigateToSessionWindow"
                                        :icon="contact" block type="default" shape="rectangle" size="small"
                                    >立即联系</StyledButton>
                                    <StyledButton
                                        v-else :icon="viewPolicy"
                                        block type="default" shape="rectangle" size="small"
                                    >查看保单</StyledButton>
                                </view>
                            </view>
                        </view>
                    </view>
                </view>
            </view>
        </navigator>
    </view>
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
.secondaryInfo {
    min-height: 36rpx;
}
.customerName{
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
    background-image: url("./dialogueOrder.svg");
}
.orderItem.serviceOrder .orderType:before{
    display: block;
    background-image: url("./serviceOrder.svg");
}
.orderItem.purchaseOrder .orderType:before{
    display: block;
    background-image: url("./purchaseOrder.svg");
}
.operation {

}
</style>
