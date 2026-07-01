<script setup lang="ts">
import {fetchTopThreeProducts} from "@/services/client";
import qs from "qs";
import isEmptyPicture from './isEmptyPicture.png'

defineProps<{
    product: Awaited<ReturnType<typeof fetchTopThreeProducts>>[number]
}>()
</script>

<template>
    <view class="agentRecommendProductItem">
        <navigator :url="`/packages/client-side/session/product-detail/index?${qs.stringify({productId: String(product.productId)})}`">
            <image class="productImage" :src="product.productImage || isEmptyPicture" />
        </navigator>
        <view class="main">
            <text class="productName">{{product.productName}}</text>
            <!-- TODO:接口缺少该字段，待补充-->
            <text class="productDescription"></text>
        </view>
    </view>
</template>

<style scoped>
.agentRecommendProductItem {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    row-gap: 12rpx;
    width: 220rpx;
    min-width: 220rpx;
    overflow: hidden;
}

.productImage {
    width: 160rpx;
    height: 160rpx;
    border-radius: 12rpx;
}

.main {
    display: flex;
    flex-direction: column;
}

.productName {
    color: #061225;
    font-size: 24rpx;
    line-height: 36rpx;
    text-align: center;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    text-overflow: ellipsis;
}

.productDescription {
    color: rgba(6, 24, 37, 0.40);
    text-align: center;
    font-size: 24rpx;
    line-height: 36rpx;
}
</style>