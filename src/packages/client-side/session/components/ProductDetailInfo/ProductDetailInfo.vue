<script setup lang="ts">
import {fetchProductDetail} from "@/services/client";
import DocumentLink from "@/components/DocumentLink/DocumentLink.vue";
import qs from 'qs';

type ProductDetail = Partial<Awaited<ReturnType<typeof fetchProductDetail>>>
const props = defineProps<{
    productDetail: ProductDetail,
    productId: string | null
}>()

const toProductInfo = async (title: string) => {
    await uni.navigateTo({
        url: `/packages/client-side/session/product-info/index?${qs.stringify({title: encodeURIComponent(title),productId: props.productId})}`
    });
}

</script>

<template>
    <view class="productDetailInfo">
        <view class="productInfo">
            <view :class="['productName', {'presented': productDetail.isFreeInsurance}]">{{productDetail.productName}}</view>
            <view class="productType">
                <view>{{productDetail.insuranceProductType}}</view>
                <view v-if="productDetail.insuranceCompanyName">保险公司：{{productDetail.insuranceCompanyName}}</view>
            </view>
        </view>
        <DocumentLink :src="productDetail.terms" v-if="productDetail.terms">
            <view class="productInfo">
                <view class="productLabel terms">条款详情</view>
            </view>
        </DocumentLink>
        <view class="productInfo" v-if="productDetail.insuranceLiability">
            <view class="productLabel">
                <text>保险责任</text>
                <view class="detail" @click="toProductInfo('保险责任')">详细</view>
            </view>
            <text class="responsibility">{{productDetail.insuranceLiability}}</text>
        </view>
        <view class="productInfo" v-if="productDetail.riskAdvisory">
            <view class="productLabel">
                <text>风险提示</text>
                <view class="detail" @click="toProductInfo('风险提示')">详细</view>
            </view>
            <text class="responsibility">{{productDetail.riskAdvisory}}</text>
        </view>
    </view>

</template>

<style scoped>
.productDetailInfo {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16rpx;
    padding: 16rpx 24rpx;
    box-sizing: border-box;
}
.productInfo {
    width: 702rpx;
    padding: 30rpx 24rpx;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 16rpx;
    border-radius: 20rpx;
    background: #FFF;
}

.productName {
    color: #06C6D6;
    font-size: 36rpx;
    font-weight: bold;
    line-height: 52rpx;
    display: flex;
    align-items: center;
}

.presented::after {
    content: '有赠险';
    height: 40rpx;
    padding: 4rpx 12rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 20rpx;
    border-radius: 512rpx;
    background: #E6FFFD;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    flex-shrink: 0;
}

.productType {
    display: flex;
    flex-direction: column;
    gap: 10rpx;
    overflow: hidden;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}

.productLabel {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.terms {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.terms::after,
.detail::after {
    content: '';
    width: 36rpx;
    height: 36rpx;
    flex-shrink: 0;
    background: url("./arrow.svg") no-repeat center / contain;
}

.responsibility {
    width: 100%;
    color: rgba(6, 24, 37, 0.40);
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    text-overflow: ellipsis;
    word-wrap: break-word;
    word-break: break-word;
    font-size: 24rpx;
    line-height: 36rpx;
}

.detail {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: normal;
}

</style>