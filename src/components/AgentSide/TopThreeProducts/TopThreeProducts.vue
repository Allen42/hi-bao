<script setup lang="ts">
import {onMounted, reactive} from "vue";
import {fetchTopThreeProducts} from "@/services/agent";
import qs from "qs";

const topThreeProducts = reactive<Awaited<ReturnType<typeof fetchTopThreeProducts>>>([])
onMounted(async () => {
    topThreeProducts.splice(0, Infinity, ...await fetchTopThreeProducts())
})
</script>

<template>
    <view class="topThreeProducts" v-if="topThreeProducts.length > 0">
        <view class="wrapper">
            <view class="main">
                <view class="product" v-for="(product, index) in topThreeProducts" :key="index">
                    <navigator :url="`/packages/agent-side/product/product-detail/index?${qs.stringify({productId: String(product.id)})}`">
                        <image class="productImage" :src="product.productImage"/>
                    </navigator>
                    <text class="productName">{{product.productName}}</text>
                </view>
            </view>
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
    flex: 1;
}

.productImage {
    width: 128rpx;
    height: 128rpx;
    border-radius: 12rpx;
    background: no-repeat top / 100% auto;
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
}
</style>
