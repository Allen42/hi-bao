<script setup lang="ts">
import {computed, onMounted, reactive, ref} from "vue";
import qs from 'qs'
import TencentCloudChat from "@tencentcloud/chat";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {
    createTradingOrderForFreeOrder,
    createTradingOrderForOneToOneExpertConsultation,
    fetchProductDetail,
    tryToLoginTencentIMService
} from "@/services/client";
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue'
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";
import {
    createPayloadForShareProduct,
    packetPayload,
    readyForTencentIMService
} from "@/services/theTencentIMService";
import {APIError, wrapWithOverrideError} from "@/services/common";
import PopupToast from "@/components/PopupToast/PopupToast.vue";
import SwiperView from "@/packages/client-side/session/components/SwiperView/SwiperView.vue";
import ProductDetailInfo from "@/packages/client-side/session/components/ProductDetailInfo/ProductDetailInfo.vue";

const props = defineProps<{
    productId: string | null
}>()

const product = reactive<Partial<Awaited<ReturnType<typeof fetchProductDetail>>>>({})
const popupToast = ref<InstanceType<typeof PopupToast>>()

const navigateToConversationWindow = wrapWithErrorMessage(wrapWithLoadingPrompt(async () => {
    if(!props.productId) throw new Error("缺少产品ID");
    await tryToLoginTencentIMService()
    const chat = await readyForTencentIMService()
    const productId = props.productId
    const {agentUserId: userId, productName, productImage} = product
    const message = chat.createCustomMessage({conversationType: TencentCloudChat.TYPES.CONV_C2C, to: userId!, payload: packetPayload(
        createPayloadForShareProduct({productId, productName: productName!, productImage: productImage!})
    )})
    await chat.sendMessage(message)
    await uni.navigateTo({url: `/packages/client-side/session/conversation-window/index?${qs.stringify({userId})}`})
}))

const toConsult = wrapWithErrorMessage(async () => {
    if(!props.productId) throw new Error("缺少产品ID");
    const {needToPurchase, isFree} = product
    const productId = props.productId
    if(needToPurchase) {
        if(isFree) await createTradingOrderForFreeOrder(productId)
        else {
            const paymentOptions = await createTradingOrderForOneToOneExpertConsultation({productId})
            await wrapWithOverrideError(async () => await uni.requestPayment(paymentOptions), new APIError('您未完成支付'))()
            await popupToast.value?.show({title: '支付成功', icon: 'success'})
        }
    }
    await navigateToConversationWindow()
})

const goBack = () => {
    const pages = getCurrentPages();
    if (pages.length === 1) {
        uni.switchTab({ url: '/pages/client-side/home/index' })
    } else {
        uni.navigateBack();
    }
}

const statusBarHeight = ref(0)

onMounted(wrapWithErrorMessage(async () => {
    if(!props.productId) throw new Error("缺少产品ID");
    Object.assign(product, await fetchProductDetail(props.productId))

    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
}))

const showNavigation = computed(() => product.productPicture && product.productPicture.length > 0)
</script>

<template>
    <view class="productDetail">
        <view class="backIcon" :style="{ top: statusBarHeight + 'px' }" @click="goBack" v-if="showNavigation"></view>
        <NavigationBar v-if="!showNavigation"></NavigationBar>
        <scroll-view class="scrollView" scroll-y>
            <SwiperView v-if="showNavigation" :swiper-image="product.productPicture || []" />
            <ProductDetailInfo :product-detail="product" :product-id="productId" />
        </scroll-view>
        <view :class="['agentInfo', {
            vip: product.isAgentVip,
            realNameAuthentication: product.isAgentRealNameAuthentication
        }]">
            <view class="wrapper">
                <navigator class="container" :url="`/packages/client-side/session/contact-information/index?${qs.stringify({agentId: product.agentId})}`">
                    <DefaultAvatarFallback class="profilePhoto" :src="product.agentProfilePhoto" />
                    <view class="main">
                        <view class="agentName">{{product.agentName}}</view>
                        <view class="agentServiceScore">{{product.agentServiceScore}}</view>
                    </view>
                </navigator>
                <view class="aside">
                    <view class="price" v-if="product.needToPurchase">{{product.price}}</view>
                    <StyledButton class="consult" type="primary" block @click="toConsult">咨询专家</StyledButton>
                </view>
            </view>
        </view>
    </view>
    <PopupToast ref="popupToast" />
</template>

<style scoped>
.productDetail {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.scrollView {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: #f6f7fa;
}

.backIcon {
    position: fixed;
    left: 20rpx;
    z-index: 10;
    width: 48rpx;
    height: 48rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: url("./back.svg") no-repeat center / contain;
    margin-top: 16rpx;
}

.agentInfo {
    padding: 24rpx 0 calc(env(safe-area-inset-bottom) + 24rpx);
    background-color: #fff;
}

.wrapper {
    display: flex;
    align-items: center;
    margin: 0 32rpx;
    column-gap: 20rpx;
    justify-content: space-between;
}

.container {
    display: flex;
    align-items: center;
    column-gap: 20rpx;
}

.profilePhoto {
    position: relative;
}

.profilePhoto.profilePhoto :deep(image) {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
}

.agentInfo.vip .profilePhoto::after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./vip.svg") no-repeat center / contain;
    position: absolute;
    right: 4rpx;
    bottom: -4rpx;
}

.main {
    flex: 1;
    display: flex;
    flex-direction: column;
    row-gap: 4rpx;
}

.agentName {
    display: flex;
    align-items: center;
    column-gap: 4rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    font-weight: bold;
}

.agentName::after {
    content: '未实名';
    display: inline-block;
    color: #4688B8;
    font-size: 20rpx;
    line-height: 32rpx;
    padding: 0 12rpx;
    border-radius: 12rpx;
    background-color: #E8F5FF;
}

.agentInfo.realNameAuthentication .agentName::after {
    content: '已实名';
}

.agentServiceScore {
    color: #B89149;
    font-size: 28rpx;
    line-height: 44rpx;
    display: flex;
    align-items: center;
    column-gap: 4rpx;
}

.agentServiceScore::before {
    content: '专业分';
    display: inline-block;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}

.aside {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    row-gap: 24rpx;
}
.price {
    color: #F4992E;
    font-weight: bold;
    font-size: 28rpx;
    line-height: 44rpx;
}
.consult {
    display: block;
}
</style>
