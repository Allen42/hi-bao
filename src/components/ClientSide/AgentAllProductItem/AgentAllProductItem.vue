<script setup lang="ts">
import qs from 'qs'
import TencentCloudChat from "@tencentcloud/chat";
import {type fetchAgentAllProducts, tryToLoginTencentIMService} from "@/services/client";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {
    createPayloadForShareProduct,
    packetPayload,
    readyForTencentIMService
} from "@/services/theTencentIMService";
import isEmptyPicture from './isEmptyPicture.png'

const props = defineProps<{
    product: Awaited<ReturnType<typeof fetchAgentAllProducts>>['products'][number]
}>()

const navigateToConversationWindow = wrapWithErrorMessage(wrapWithLoadingPrompt(async () => {
    await tryToLoginTencentIMService()
    const chat = await readyForTencentIMService()
    const {userId, productName, productId, productImage} = props.product
    const message = chat.createCustomMessage({conversationType: TencentCloudChat.TYPES.CONV_C2C, to: userId, payload: packetPayload(
        createPayloadForShareProduct({productId, productName, productImage})
    )})
    await chat.sendMessage(message)
    await uni.navigateTo({url: `/packages/client-side/session/conversation-window/index?${qs.stringify({userId})}`})
}))
</script>

<template>
    <view class="agentAllProductItem">
        <navigator :url="`/packages/client-side/session/product-detail/index?${qs.stringify({productId: String(product.productId)})}`">
            <image class="productImage" :src="product.productImage || isEmptyPicture"/>
        </navigator>
        <view class="main">
            <text class="productName">{{product.productName}}</text>
            <!-- TODO:接口缺少对应字段，待补充-->
            <text class="productDescription"></text>
            <view class="priceAndContact">
                <view class="priceText">
                    <text class="symbol">￥</text>
                    <text class="price">{{product.price}}</text>
                    <text class="tip">起</text>
                </view>
                <StyledButton type="primary" size="small" @click="navigateToConversationWindow">咨询专家</StyledButton>
            </view>
        </view>
    </view>
</template>

<style scoped>
.agentAllProductItem {
    margin: 0 24rpx;
    display: flex;
    align-items: center;
    column-gap: 16rpx;
}

.productImage {
    width: 136rpx;
    height: 136rpx;
    border-radius: 20rpx;
}

.main {
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
    flex: 1;
    overflow: hidden;
}

.productName {
    width: 100%;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
    min-height: 44rpx;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.productDescription {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    min-height: 36rpx;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.priceAndContact {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 52rpx;
}

.priceText {
    display: flex;
    align-items: center;
}

.symbol,
.price {
    color: #F4992E;
    font-size: 28rpx;
    line-height: 44rpx;
}

.price {
    font-weight: bold;
}

.tip {
    color: #F4992E;
    font-size: 20rpx;
    line-height: 32rpx;
}
</style>