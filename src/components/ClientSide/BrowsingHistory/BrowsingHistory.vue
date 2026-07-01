<script setup lang="ts">
import {onMounted, reactive} from "vue";
import {fetchBrowsingHistory} from "@/services/client";
import EmptyData from "@/components/EmptyData/EmptyData.vue";
import isEmptyPicture from './isEmptyPicture.png'
import qs from "qs";

const browsingHistory = reactive<Awaited<ReturnType<typeof fetchBrowsingHistory>>>({
    products: [],
    isEmpty: false
})
onMounted(async () => {
    Object.assign(browsingHistory, await fetchBrowsingHistory())
})
</script>

<template>
    <view class="browsingHistory">
        <text class="title">浏览过的</text>
        <scroll-view scroll-x>
            <view class="browsingHistoryProducts">
                <view class="browsingHistoryProduct" v-for="{productId, productName, productImage} in browsingHistory.products" :key="productId">
                    <navigator :url="`/packages/client-side/session/product-detail/index?${qs.stringify({productId: String(productId)})}`">
                        <view class="productImage" :style="{backgroundImage: `url('${productImage || isEmptyPicture}')`}" />
                    </navigator>
                    <view class="productName">{{productName}}</view>
                </view>
            </view>
            <EmptyData description="暂无浏览记录" size="small" v-if="browsingHistory.isEmpty"/>
        </scroll-view>
    </view>
</template>

<style scoped>
.browsingHistory {
    display: flex;
    flex-direction: column;
    padding: 20rpx 24rpx 32rpx 24rpx;
    row-gap: 20rpx;
    background-color: #fff;
    border-radius: 20rpx;
    position: relative;
    margin: 0 32rpx;
}
.browsingHistory::after {
    content: '';
    display: inline-block;
    width: 106rpx;
    height: 100%;
    position: absolute;
    right: 0;
    top: 0;
    background: url("mask.svg") no-repeat center / contain;
}
.title {
    font-size: 28rpx;
    color: #061225;
    line-height: 44rpx;
}
.browsingHistoryProducts {
    display: flex;
    column-gap: 12rpx;
    align-items: flex-start;
    margin-right: 106rpx;
}
.browsingHistoryProduct {
    display: flex;
    width: 170rpx;
    min-width: 170rpx;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    row-gap: 16rpx;
}
.productImage {
    width: 128rpx;
    height: 128rpx;
    border-radius: 12rpx;
    background: #f1f5f7 no-repeat top center / cover;
}
.productName {
    text-align: center;
    font-size: 24rpx;
    line-height: 36rpx;
}
</style>
