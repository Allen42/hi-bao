<script setup lang="ts">
import {onMounted, reactive} from "vue";
import {fetchRecommendInsuranceProducts} from "@/services/client";
import qs from "qs";
const recommendProducts = reactive<Awaited<ReturnType<typeof fetchRecommendInsuranceProducts>>>([])

onMounted(async () => {
    recommendProducts.splice(0, recommendProducts.length, ...await fetchRecommendInsuranceProducts())
})
</script>

<template>
    <view class="productRecommend">
        <text class="title">为您推荐</text>
        <scroll-view scroll-x>
            <view class="recommendProducts">
                <navigator v-for="({productId, productName, productType, productImage, matchedDegree}) in recommendProducts" :key="productId"
                           :url="`/packages/client-side/requirement/insurance-completion-recommendations/index?${qs.stringify({productType: productType})}`">
                    <view class="recommendProduct">
                        <view class="productImage" :style="{backgroundImage: `url('${productImage}')`}" />
                        <view class="main">
                            <view class="productName">
                                <view class="productNameText">{{productName}}</view>
                            </view>
                            <view class="matchedDegreeInfo">
                                <text>匹配度</text>
                                <text class="matchedDegree">{{matchedDegree}}</text>
                            </view>
                        </view>
                    </view>
                </navigator>
            </view>
        </scroll-view>
    </view>
</template>

<style scoped>
.productRecommend {
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    padding: 20rpx 24rpx 32rpx;
    border-radius: 20rpx;
    background-color: #fff;
    position: relative;
    overflow: hidden;
    margin: 0 32rpx;
}
.productRecommend::after {
    content: '';
    position: absolute;
    right: 0;
    top: 0;
    width: 106rpx;
    height: 100%;
    background: url("./mask.png") no-repeat center / cover;
}
.title {
    color: #061225;
    font-size: 28rpx;
    line-height: 44rpx;
}
.recommendProducts {
    display: flex;
    column-gap: 24rpx;
    padding-right: 20rpx;
    width: fit-content;
}
.recommendProduct {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 12rpx;
}
.productImage {
    width: 230rpx;
    height: 128rpx;
    background: #f1f5f7 no-repeat top center / cover;
    border-radius: 12rpx;
}
.main {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    row-gap: 4rpx;
}
.productName {
    color: #061225;
    font-size: 28rpx;
    text-align: center;
    display: flex;
    column-gap: 4rpx;
    line-height: 36rpx;
}

.productNameText {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    line-clamp: 2;
    -webkit-line-clamp: 2;
    overflow: hidden;
    text-overflow: ellipsis;
}

.productName::before,
.productName::after {
    content: '';
    width: 17rpx;
    min-width: 17rpx;
    height: 36rpx;
    display: flex;
    align-items: center;
}
.productName::before {
    background: url("./beforeProductNameDecoration.svg") no-repeat center / contain;
}
.productName::after {
    background: url("./afterProductNameDecoration.svg") no-repeat center / contain;
}
.matchedDegreeInfo {
    display: flex;
    align-items: center;
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.4);
}
.matchedDegree {
    color: #E79D15;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
</style>
