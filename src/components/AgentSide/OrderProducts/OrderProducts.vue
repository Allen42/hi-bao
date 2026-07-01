<script setup lang="ts">
import type {fetchOrderDetail} from "@/services/agent";
import isEmptyPicture from './isEmptyPicture.svg'

defineProps<{
    order: Partial<Pick<Awaited<ReturnType<typeof fetchOrderDetail>>,
        'productCover' | 'productName' | 'customerName' | 'productAmountText' | 'productCount'>>
}>()
</script>

<template>
    <view class="orderProducts">
        <text class="title">订单商品</text>
        <view class="products">
            <view class="product">
                <image class="productCover" :src="order.productCover || isEmptyPicture" />
                <view class="summary">
                    <text class="productName">{{order.productName}}</text>
                    <text class="customerName">客户：{{order.customerName}}</text>
                </view>
                <text class="productCount">x{{ order.productCount }}</text>
            </view>
        </view>
        <text class="orderAmount">{{ order.productAmountText }}</text>
    </view>
</template>

<style scoped>
.orderProducts {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    background: white;
    border-radius: 20rpx;
    padding: 24rpx;
}
.title {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}
.products {
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
}

.product {
    display: flex;
    column-gap: 16rpx;
}

.productCover {
    width: 92rpx;
    height: 92rpx;
    border-radius: 12rpx;
    background: lightgray;
    flex-shrink: 0;
}

.summary {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    row-gap: 12rpx;
}

.productName {
    font-size: 28rpx;
    line-height: 44rpx;
    color: rgba(6, 20, 37, 0.80);
}

.customerName {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}

.orderAmount {
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
    align-self: flex-end;
}

.productCount {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 44rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
</style>
