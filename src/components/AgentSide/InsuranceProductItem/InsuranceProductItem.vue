<script setup lang="ts">
import type {convertInsuranceProductInShelfManagement} from '@/services/agent'
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import qs from 'qs'
import {inject, computed} from "vue";
import {providerKey} from "@/pages/agent-side/home/keyts";
import isEmptyPicture from './isEmptyPicture.png'

const props = defineProps<{
    insuranceProduct: ReturnType<typeof convertInsuranceProductInShelfManagement>
}>()
const isOffSale = computed(() => props.insuranceProduct.productSale === '已下架')
const shareManager = inject(providerKey)
const shareProduct = () => {
    const {id: productId, productName, productImageUrl, insuranceType} = props.insuranceProduct
    shareManager?.setShareInfo({
        title: productName,
        path: `/packages/common/skip-blank-page/index?${qs.stringify({
            path: `/packages/client-side/session/product-detail/index?${qs.stringify({productId})}`
        })}`,
        desc: insuranceType,
        imageUrl: productImageUrl
    })
}

</script>

<template>
    <view class="insuranceProductItem" >
        <navigator :url="`/packages/agent-side/product/product-detail/index?${qs.stringify({productId: insuranceProduct.id})}`">
            <image :class="['productImage', { offSale: isOffSale }]" :src="insuranceProduct.productImageUrl || isEmptyPicture"/>
        </navigator>
        <view class="main">
            <text class="name" :class="{ offSale: isOffSale }">{{insuranceProduct.productName}}</text>
            <view class="introductionAndPrice">
                <text :class="['productSale', insuranceProduct.productSale === '已上架' ? 'saleStatusOn' : 'saleStatusOff']">{{insuranceProduct.productSale}}</text>
<!--                <text class="price">{{insuranceProduct.productPrice}}</text>-->
            </view>
            <view class="visitorCountAndShare" :class="{ offSale: isOffSale }">
                <text class="visitorCount">{{insuranceProduct.visitorCount}}</text>
                <StyledButton size="small" type="secondary" class="share" open-type="share" :disabled="isOffSale" @click="shareProduct">分享</StyledButton>
            </view>
        </view>
    </view>
</template>

<style scoped>
.insuranceProductItem {
    display: flex;
    align-items: center;
    column-gap: 16rpx;
    padding: 24rpx 0;
    margin: 0 32rpx;
}

.productImage {
    width: 136rpx;
    height: 136rpx;
    border-radius: 20rpx;
}

.main {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
}

.name {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.introductionAndPrice {
    height: 36rpx;
    display: flex;
    justify-content: space-between;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    align-items: center;
}

.productSale {
    width: 92rpx;
    height: 40rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 20rpx;
    font-size: 20rpx;
    line-height: 32rpx;
    box-sizing: border-box;
}
.saleStatusOn {
    color: #E79D15;
    border: 1px solid #E79D15;
}
.saleStatusOff {
    color: #F84F52;
    border: 1px solid rgba(248, 79, 82, 0.40);
}

.visitorCountAndShare {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.visitorCount {
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.visitorCount::before {
    content: '';
    display: inline-block;
    width: 32rpx;
    height: 32rpx;
    background: url("./visitorCount.svg") no-repeat center / contain;
}
.offSale {
    opacity: 0.3;
}
</style>
