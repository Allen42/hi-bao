<script setup lang="ts">
import qs from "qs";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {
    createTradingOrderForFreeOrder,
    createTradingOrderForOneToOneExpertConsultation,
    fetchExpertConsultations
} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError, wrapWithOverrideError} from "@/services/common";
import {ref} from "vue";
import PopupToast from "@/components/PopupToast/PopupToast.vue";

const props = defineProps<{
    consultation: Awaited<ReturnType<typeof fetchExpertConsultations>>['consultations'][number]
}>()

const emit = defineEmits<{
    showPopupPriceDescription: [],
    purchased: []
}>()

const popupToast = ref<InstanceType<typeof PopupToast>>()

const navigateToSessionWindow = wrapWithErrorMessage(async () => {
    const {isPurchased, productId, isFree} = props.consultation
    if(!isPurchased) {
        if(isFree) await createTradingOrderForFreeOrder(productId)
        else {
            const paymentOptions = await createTradingOrderForOneToOneExpertConsultation({productId})
            await wrapWithOverrideError(async () => await uni.requestPayment(paymentOptions), new APIError('您未完成支付'))()
            await popupToast.value?.show({title: '支付成功', icon: 'success'})
        }
        emit('purchased')
    }
    if(!props.consultation.userId) throw new APIError('找不到该代理人ID')
    await uni.navigateTo({url: `/packages/client-side/session/conversation-window/index?${qs.stringify({userId: props.consultation.userId})}`})
})
</script>

<template>
    <view class="expertConsultationItem">
        <view class="consultationCover">
            <navigator :url="`/packages/client-side/session/product-detail/index?${qs.stringify({productId: String(consultation.productId)})}`">
                <view class="cover" :style="{backgroundImage: `url('${consultation.coverUrl}')`}" />
            </navigator>
            <view class="score">专业评分 <text class="scoreHighlight">{{ consultation.score }}</text></view>
        </view>
        <view class="container">
            <view class="consultationCategories">
                <view class="consultationItem" v-for="(category, index) in consultation.consultationCategories" :key="index">
                    {{category}}
                </view>
            </view>
            <view class="consultationPrice">
                <view class="priceDescription" @click="$emit('showPopupPriceDescription')">价格说明</view>
                <StyledButton class="consult" @click="navigateToSessionWindow" block type="primary" size="small">
                    <text class="price" v-if="!consultation.isPurchased">{{consultation.price}}</text>咨询
                </StyledButton>
            </view>
        </view>
        <PopupToast ref="popupToast" />
    </view>
</template>

<style scoped>
.expertConsultationItem{
    overflow: hidden;
    border-radius: 20rpx;
}
.consultationCover {
    position: relative;
}
.cover {
    display: block;
    width: 100%;
    height: 300rpx;
    background: #f1f5f7 no-repeat top center / cover;
}
.score {
    position: absolute;
    right: 12rpx;
    bottom: 16rpx;
    padding: 6rpx 16rpx;
    box-sizing: border-box;
    border-radius: 44rpx;
    color: #FFFFFF;
    font-size: 24rpx;
    line-height: 36rpx;
    background: rgba(0, 0, 0, 0.60);
}
.scoreHighlight {
    color: #F4992E;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
.container {
    display: flex;
    justify-content: space-between;
    padding: 24rpx;
    box-sizing: border-box;
    min-height: 164rpx;
    background: linear-gradient(180deg, #E5F6FF 0%, #FFFFFF 34.27%), #FFFFFF;
    box-shadow: 0 4rpx 4rpx 0 rgba(255, 255, 255, 0.50) inset;
}
.consultationCategories {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
    width: 361rpx;
}
.consultationItem {
    height: min-content;
    padding: 6rpx 12rpx;
    box-sizing: border-box;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    border-radius: 12rpx;
    background: rgba(6, 26, 37, 0.05);
}
.consultationPrice {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: flex-end;
}
.priceDescription {
    display: flex;
    align-items: center;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
.priceDescription:before {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    margin-right: 4rpx;
    background: url("./warning.svg") no-repeat center / contain;
}
.consult {
    min-width: 162rpx;
    height: 56rpx;
}
.price{
    font-weight: bold;
    margin-right: 12rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
</style>
