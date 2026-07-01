<script setup lang="ts">
import type {convertInsuranceProductInShelfManagement} from "@/services/agent";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import StyledCheckbox from "@/components/StyledCheckbox/StyledCheckbox.vue";
import {inject} from "vue";
import {providerKey} from "@/packages/agent-side/product/shelf-management/keys";
import StyledLabel from "@/components/StyledLabel/StyledLabel.vue";
import qs from "qs";

defineProps<{
    starAgentConsultationProduct: ReturnType<typeof convertInsuranceProductInShelfManagement>
}>()

const context = inject(providerKey)
</script>

<template>
    <StyledLabel>
        <view class="starAgentConsultationProductItem">
            <view class="wrapper">
                <StyledCheckbox v-show="context?.isModifying" :disabled="!context?.isModifying" :value="starAgentConsultationProduct.id"/>
                <view class="content">
                    <navigator :url="`/packages/agent-side/product/product-detail/index?${qs.stringify({productId: starAgentConsultationProduct.id})}`">
                        <view class="productImage" :style="{backgroundImage: `url('${starAgentConsultationProduct.productImageUrl}')`}" />
                    </navigator>
                    <view class="main">
                        <view class="productNameAndPrice">
                            <text class="name">{{ starAgentConsultationProduct.productName }}</text>
                            <text class="price">{{ starAgentConsultationProduct.productPrice }}</text>
                        </view>
                        <view class="visitorCountAndShare">
                            <text class="visitorCount">{{ starAgentConsultationProduct.visitorCount }}</text>
                            <view @click.stop>
                                <StyledButton size="small" type="secondary" class="share" open-type="share" shape="rectangle">分享</StyledButton>
                            </view>
                        </view>
                    </view>
                </view>
            </view>
        </view>
    </StyledLabel>
</template>

<style scoped>
.starAgentConsultationProductItem {
    padding: 24rpx 32rpx;
}

.wrapper {
    display: flex;
    align-items: center;
    column-gap: 16rpx;
}

.content {
    display: flex;
    flex-direction: column;
    background-color: #F6F7FA;
    border-radius: 20rpx;
    overflow: hidden;
    flex: 1;
}

.productImage {
    width: 100%;
    height: 270rpx;
    background: #f1f5f7 no-repeat top center / cover;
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
    background: url("visitorCount.svg") no-repeat center / contain;
}
</style>
