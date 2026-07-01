<script setup lang="ts">
import type {convertInsuranceProductInShelfManagement} from '@/services/agent'
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import StyledCheckbox from "@/components/StyledCheckbox/StyledCheckbox.vue";
import StyledLabel from "@/components/StyledLabel/StyledLabel.vue";
import {inject, computed} from "vue";
import {providerKey as shelfManagementProviderKey} from "@/packages/agent-side/product/shelf-management/keys";
import {providerKey as homeProviderKey} from "@/pages/agent-side/home/keyts";
import qs from "qs";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import isEmptyPicture from './isEmptyPicture.png'

const props = defineProps<{
    insuranceProduct: ReturnType<typeof convertInsuranceProductInShelfManagement>
}>()

const emit = defineEmits<{
    toggleSaleStatus: [productId: string]
}>()

const context = inject(shelfManagementProviderKey)

const isOffSale = computed(() => props.insuranceProduct.productSale === '已下架')
const saleButtonClass = computed(() => props.insuranceProduct.productSale === '已上架' ? 'saleOff' : 'saleOn')
const saleButtonText = computed(() => props.insuranceProduct.productSale === '已上架' ? '下架' : '上架')

const handleEditClick = wrapWithErrorMessage(async () => {
    await uni.navigateTo({
        url: `/packages/agent-side/product/create-insurance-product/index?productId=${props.insuranceProduct.id}`
    })
})

const handleToggleSaleStatus = async () => {
    emit('toggleSaleStatus', props.insuranceProduct.id)
}

const shareManager = inject(homeProviderKey)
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
    <StyledLabel>
        <view class="insuranceProductItem">
            <StyledCheckbox v-show="context?.isModifying.value" :disabled="!context?.isModifying.value" :value="insuranceProduct.id"/>
            <navigator :url="`/packages/agent-side/product/product-detail/index?${qs.stringify({productId: insuranceProduct.id})}`">
                <image class="productImage" :src="insuranceProduct.productImageUrl || isEmptyPicture" :class="{ offSale: isOffSale }"/>
            </navigator>
            <view class="main">
                <text class="name" :class="{ offSale: isOffSale }">{{insuranceProduct.productName}}</text>
                <view class="introductionAndPrice">
                    <text :class="['productSale', insuranceProduct.productSale === '已上架' ? 'saleStatusOn' : 'saleStatusOff']">{{insuranceProduct.productSale}}</text>
<!--                    <text class="price" :class="{ offSale: isOffSale }">{{insuranceProduct.productPrice}}</text>-->
                </view>
                <view class="visitorCountAndShare">
                    <text class="visitorCount" :class="{ offSale: isOffSale }">{{insuranceProduct.visitorCount}}</text>
                    <view @click.stop v-if="!context?.isModifying.value">
                        <StyledButton :disabled="isOffSale" size="small" type="secondary" class="share" open-type="share" shape="rectangle" @click="shareProduct" :class="{ offSale: isOffSale }">分享</StyledButton>
                    </view>
                    <view @click.stop v-if="context?.isModifying.value" class="editAndSale">
                        <StyledButton size="small" type="secondary" class="share" shape="rectangle" @click="handleEditClick">修改</StyledButton>
                        <StyledButton size="small" type="secondary" :class="saleButtonClass" shape="rectangle" @click="handleToggleSaleStatus">{{saleButtonText}}</StyledButton>
                    </view>
                </view>
            </view>
        </view>
    </StyledLabel>
</template>

<style scoped>
.insuranceProductItem {
    display: flex;
    align-items: center;
    column-gap: 16rpx;
    padding: 24rpx 32rpx;
}
.productImage {
    width: 136rpx;
    height: 136rpx;
    border-radius: 20rpx;
}
.main {
    flex: 1;
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
}
.name {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}
.introductionAndPrice {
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
    background: url("visitorCount.svg") no-repeat center / contain;
}
.editAndSale {
    height: 100%;
    display: flex;
    align-items: center;
    column-gap: 20rpx;
}
.saleOn.saleOn :deep(button) {
    color: #E79D15;
    background: rgba(231, 157, 21, 0.16);
}
.saleOff.saleOff :deep(button) {
    color: #F84F52;
    background: rgba(248, 79, 82, 0.15);
}
.offSale {
    opacity: 0.3;
}
</style>
