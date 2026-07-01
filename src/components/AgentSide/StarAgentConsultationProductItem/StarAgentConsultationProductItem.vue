<script setup lang="ts">
import type {convertInsuranceProductInShelfManagement} from "@/services/agent";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import qs from 'qs'
import {providerKey} from "@/pages/agent-side/home/keyts";
import {inject} from "vue";

const props = defineProps<{
    starAgentConsultationProduct: ReturnType<typeof convertInsuranceProductInShelfManagement>
}>()
const shareManager = inject(providerKey)
const shareProduct = () => {
    const {id: productId, productName, productImageUrl, insuranceType} = props.starAgentConsultationProduct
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
    <view class="starAgentConsultationProductItem">
        <navigator :url="`/packages/agent-side/product/product-detail/index?${qs.stringify({productId: starAgentConsultationProduct.id})}`">
            <image class="productImage" :src="starAgentConsultationProduct.productImageUrl" />
        </navigator>
        <view class="main">
            <view class="productNameAndPrice">
                <text class="name">{{ starAgentConsultationProduct.productName }}</text>
<!--                <text class="price">{{ starAgentConsultationProduct.productPrice }}</text>-->
            </view>
            <view class="visitorCountAndShare">
                <text class="visitorCount">{{ starAgentConsultationProduct.visitorCount }}</text>
                <StyledButton size="small" type="secondary" class="share" open-type="share" @click="shareProduct">分享</StyledButton>
            </view>
        </view>
    </view>
</template>

<style scoped>
.starAgentConsultationProductItem {
    display: flex;
    flex-direction: column;
    margin: 24rpx 32rpx;
    background-color: #F6F7FA;
    border-radius: 20rpx;
    overflow: hidden;
}

.productImage {
    width: 100%;
    height: 270rpx;
}

.main {
    padding: 16rpx 24rpx;
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
}

.productNameAndPrice,
.visitorCountAndShare {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.name {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}

.price {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}

.visitorCount {
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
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
</style>
