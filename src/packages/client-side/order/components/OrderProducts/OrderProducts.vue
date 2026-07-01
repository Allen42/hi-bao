<script setup lang="ts">
import type {fetchOrderDetail} from "@/services/client";
import isEmptyPicture from './isEmptyPicture.svg'

defineProps<{
    order: Partial<Pick<
        Awaited<ReturnType<typeof fetchOrderDetail>>,
        'productCover' | 'productName' | 'agentName' | 'productCount' | 'productAmount'
    >>
}>()
</script>

<template>
    <view class="orderProducts">
        <text class="header">订单商品</text>
        <view class="main">
            <view class="productsInfo">
                <image class="productCover" :src="order.productCover || isEmptyPicture"/>
                <view class="productsDetail">
                    <view class="product">
                        <text class="productName">{{order.productName}}</text>
                        <text class="productCount">x{{order.productCount}}</text>
                    </view>
                    <view class="agentName">代理人：{{order.agentName}}</view>
                </view>
            </view>
            <view class="orderPrice">
                <text>{{order.productAmount}}</text>
            </view>
        </view>
    </view>
</template>

<style scoped>
.orderProducts {
    display: flex;
    flex-direction: column;
    padding: 24rpx;
    border-radius: 20rpx;
    background-color: white;
    box-sizing: border-box;
    box-shadow: 0 4rpx 8rpx 0 rgba(0, 0, 0, 0.02);
}
.header {
    font-size: 28rpx;
    margin-bottom: 20rpx;
}
.main {
    display: flex;
    flex-direction: column;
}
.productCover {
    width: 92rpx;
    height: 92rpx;
    border-radius: 12rpx;
    flex-shrink: 0;
    background-color: rgb(213, 213, 213);
}
.productsInfo {
    display: flex;
    column-gap: 16rpx;
}
.productsDetail {
    flex: 1;
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
}
.product{
    display: flex;
    justify-content: space-between;
}
.productName {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}
.productCount {
    line-height: 44rpx;
    font-size: 24rpx;
    color: rgba(6, 24, 37, 0.40);
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
.agentName,
.orderPrice{
    line-height: 36rpx;
    font-size: 24rpx;
    color: rgba(6, 24, 37, 0.40);
}
.orderPrice {
    text-align: right;
}
</style>
