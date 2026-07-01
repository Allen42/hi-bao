<script setup lang="ts">
import {onMounted, reactive} from "vue";
import {fetchTopThreeProducts} from "@/services/client";
import isEmptyPicture from './isEmptyPicture.png'
import qs from 'qs'

const topThreeProducts = reactive<Awaited<ReturnType<typeof fetchTopThreeProducts>>>([])

const props = defineProps<{
    agentId: string
}>()

onMounted(async () => {
    topThreeProducts.splice(0, Infinity, ...await fetchTopThreeProducts(props.agentId))
})
</script>

<template>
    <view class="topThreeProducts">
        <view class="wrapper">
            <view class="main">
                <view v-if="topThreeProducts && topThreeProducts.length > 0" class="product" v-for="(product, index) in topThreeProducts" :key="index">
                    <navigator :url="`/packages/client-side/session/product-detail/index?${qs.stringify({productId: String(product.productId)})}`">
                        <image class="productImage" :src="product.productImage || isEmptyPicture" />
                    </navigator>
                    <text class="productName">{{product.productName}}</text>
                </view>
                <view v-else class="noProducts">还没有任何产品</view>
            </view>
            <navigator class="footer" :url="`/packages/client-side/session/agent-products/index?${qs.stringify({agentId})}`">浏览全部</navigator>
        </view>
    </view>
</template>

<style scoped>
.topThreeProducts {
    padding: 0 24rpx;
}
.wrapper {
    width: 100%;
    padding: 24rpx 0 24rpx 24rpx;
    box-sizing: border-box;
    background-color: #fff;
    display: flex;
    align-items: center;
    column-gap: 16rpx;
    border-radius: 20rpx;
    overflow: hidden;
}

.main {
    flex: 1;
    display: flex;
    column-gap: 12rpx;
}

.product {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    align-items: center;
    width: 33%;
}

.productImage {
    width: 128rpx;
    height: 128rpx;
    border-radius: 12rpx;
}

.productName {
    text-align: center;
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    width: 90%;
}

.footer {
    padding: 40rpx 0 40rpx 16rpx;
    border-radius: 200rpx 0 0 200rpx;
    background-color: rgba(157, 185, 201, 0.10);
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 2rpx;
    color: rgba(6, 24, 37, 0.40);
    font-size: 20rpx;
    line-height: 24rpx;
    writing-mode: vertical-lr;
}

.footer::before {
    content: '';
    display: inline-block;
    transform: rotate(180deg);
    width: 28rpx;
    height: 28rpx;
    background: url("./right.svg") no-repeat center / contain;
}

.noProducts {
    margin: auto;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
</style>