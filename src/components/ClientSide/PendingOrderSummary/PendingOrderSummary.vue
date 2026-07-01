<script setup lang="ts">
import qs from 'qs'
import {reactive} from "vue";
import {fetchOrderStatusCount} from "@/services/client";
import {OrderStatusFilterType} from "@/types/common";
import {onShow} from "@dcloudio/uni-app";

const orderStatusCount = reactive<Awaited<ReturnType<typeof fetchOrderStatusCount>>>({
    pendingReviewOrderCount: '',
    inProgressOrderCount: '',
    isInProgressOrderEmpty: true,
    isPendingReviewOrderEmpty: true
})

onShow(async () => {
    Object.assign(orderStatusCount, await fetchOrderStatusCount())
})
</script>

<template>
    <view class="pendingOrderSummary">
        <text class="title">我的订单</text>
        <view class="operates">
            <navigator class="underway" :url="`/packages/client-side/order/client-orders/index?${qs.stringify({orderStatusFilterType: OrderStatusFilterType.Processing})}`">
                <view class="content">
                    <text class="label">进行中</text>
                    <text class="value" v-if="!orderStatusCount.isInProgressOrderEmpty">{{orderStatusCount.inProgressOrderCount}}</text>
                </view>
            </navigator>
            <navigator class="waitForEvaluate" :url="`/packages/client-side/order/client-orders/index?${qs.stringify({orderStatusFilterType: OrderStatusFilterType.PendingEvaluated})}`">
                <view class="content">
                    <text class="label">待评价</text>
                    <text class="value" v-if="!orderStatusCount.isPendingReviewOrderEmpty">{{orderStatusCount.pendingReviewOrderCount}}</text>
                </view>
            </navigator>
        </view>
    </view>
</template>

<style scoped>
.pendingOrderSummary {
    display: flex;
    flex-direction: column;
    padding: 20rpx 24rpx 32rpx;
    row-gap: 16rpx;
    border-radius: 20rpx;
    background-color: #fff;
    margin: 0 32rpx;
}
.title {
    color: #061225;
    font-size: 28rpx;
    line-height: 44rpx;
}
.operates {
    display: flex;
    justify-content: space-between;
    column-gap: 40rpx;
    padding: 0 12rpx;
}

.underway,
.waitForEvaluate{
    display: flex;
    justify-content: center;
    align-items: center;
    flex: 1;
    background: rgba(66, 151, 158, 0.04);
    border-radius: 12rpx;
    padding: 16rpx 24rpx;
    column-gap: 8rpx;
}

.content {
    position: relative;
}

.label {
    font-size: 28rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 44rpx;
    position: relative;
    z-index: 2;
}

.value {
    position: absolute;
    width: 32rpx;
    height: 32rpx;
    border-radius: 50%;
    border: 4rpx solid #fff;
    background-color: #FE715E;
    font-size: 20rpx;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    right: -29rpx;
    top: -13rpx;
    z-index: 1;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.underway::before,
.waitForEvaluate::before {
    content: '';
    display: inline-block;
    width: 64rpx;
    height: 64rpx;
}

.underway::after,
.waitForEvaluate::after{
    border: unset;
}

.underway::before {
    background: url("underway.svg") no-repeat center / contain;
}

.waitForEvaluate::before {
    background: url("waitForEvaluate.svg") no-repeat center / contain;
}
</style>
