<script setup lang="ts">
import {ref} from 'vue'
import BusinessCardCanvas from "@/components/BusinessCard/BusinessCardCanvas.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import PopupShareBusinessCard from "@/components/AgentSide/PopupShareBusinessCard/PopupShareBusinessCard.vue";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {fetchAuthenticationInfo} from "@/services/agent";
import {AuthenticationStatus} from "@/types/agent/http";

const businessCardCanvas = ref<InstanceType<typeof BusinessCardCanvas>>()
const popupShareBusinessCard = ref<InstanceType<typeof PopupShareBusinessCard>>()
const businessCardImage = ref('')
const shareBusinessCardImage = ref('')
const showShareBusinessButton = ref(true)

let resolve = () => {}
const animation = ref<'entering' | 'entered' | 'exiting' | 'exited'>('exited')

const show = wrapWithErrorMessage(async () => {
    const imageDataUrl = await wrapWithLoadingPrompt(
        async () => await businessCardCanvas.value?.generateBusinessCard({ withQRCode: false }),
        {title: '名片加载中'}
    )()
    if(!imageDataUrl) throw new Error('名片生成失败')
    businessCardImage.value = imageDataUrl
    const result = await fetchAuthenticationInfo();
    showShareBusinessButton.value = result.authenticationStatus === AuthenticationStatus.FULLY_AUTHENTICATED
    await uni.hideTabBar()
    animation.value = 'entering'
    await new Promise<void>(_resolve => resolve = _resolve)
    await uni.showTabBar()
})

const onTransitionEnd = () => {
    if (animation.value === 'entering') animation.value = 'entered'
    else if (animation.value === 'exiting') animation.value = 'exited'
}

const showPopupShareBusinessCard = async () => {
    const imageDataUrl = await wrapWithLoadingPrompt(
        async () => await businessCardCanvas.value?.generateBusinessCard({ withQRCode: true }),
        { title: '生成分享名片中' }
    )()
    if (!imageDataUrl) throw new Error('名片生成失败')
    shareBusinessCardImage.value = imageDataUrl
    const confirm = await popupShareBusinessCard.value?.show(shareBusinessCardImage.value)
    if (!confirm) return
    hide()
}
const hide = () => {
    animation.value = 'exiting'
    resolve()
}

const menuButton = uni.getMenuButtonBoundingClientRect()
const {statusBarHeight, screenWidth} = uni.getWindowInfo()
const horizontalPadding = screenWidth - menuButton.right

defineExpose({show, businessCardImage})
</script>

<template>
    <view :class="['businessCard', animation]" scroll-y :hidden="animation === 'exited'">
        <view class="mask" ref="myElement" @animationend="onTransitionEnd()" />
        <scroll-view class="scrollView" scroll-y>
            <view class="navigationBar white" :style="{padding: `${statusBarHeight}px ${horizontalPadding}px ${horizontalPadding}px`}">
                <view class="aside" :style="{width: `${menuButton.width}px`}">
                    <button class="navigateBack" :style="{padding: `0 ${horizontalPadding}px`, marginLeft: `${-horizontalPadding}px`}"  @click="hide" />
                </view>
            </view>
            <view class="container">
                <view class="businessCardCanvas">
                    <image class="businessCardImage" :src="businessCardImage"/>
                </view>
                <StyledButton v-if="showShareBusinessButton" class="share" block type="primary" size="large" @click="showPopupShareBusinessCard">分享名片</StyledButton>
            </view>
        </scroll-view>
    </view>
    <PopupShareBusinessCard ref="popupShareBusinessCard" />
    <BusinessCardCanvas ref="businessCardCanvas"/>
</template>

<style scoped>
.businessCard {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    height: 100vh;
    z-index: 500;
    overflow: hidden;
}
.mask {
    width: 100%;
    height: 100%;
    background: rgba(6, 18, 37, 0.80);
    backdrop-filter: blur(17.5rpx);
    pointer-events: none;
}
.businessCard.entering .mask {
    animation: fadeIn 400ms backwards;
}
.businessCard.exiting .mask {
    animation: fadeOut 400ms forwards;
}
.scrollView {
    position: absolute;
    z-index: 1;
    left: 0;
    bottom: 0;
    height: 100%;
    width: 100%;
}
.businessCard.entering .scrollView {
    animation: slideDown 500ms forwards;
}
.businessCard.exiting .scrollView {
    animation: slideUp 500ms backwards;
}
@keyframes fadeIn {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}
@keyframes fadeOut {
    from {
        opacity: 1;
    }
    to {
        opacity: 0;
    }
}
@keyframes slideUp {
    from {
        transform: translateY(0);
    }
    to {
        transform: translateY(-100%);
    }
}
@keyframes slideDown {
    from {
        transform: translateY(-100%);
    }
    to {
        transform: translateY(0);
    }
}
.container {
    display: flex;
    align-items: center;
    flex-direction: column;
    min-height: 100%;
    box-sizing: border-box;
    padding: 40rpx 0 calc(env(safe-area-inset-bottom) + 35rpx) 0;
}
.businessCardCanvas {
    position: relative;
    flex: 1;
}
.businessCardCanvas::before {
    content: '';
    position: absolute;
    width: 81rpx;
    height: 216rpx;
    top: -184rpx;
    left: 50%;
    transform: translateX(-50%);
    background: url("./clasp.png") no-repeat center / contain;
}
.businessCardImage {
    width: 686rpx;
    height: 1338rpx;
}
.share {
    position: fixed;
    bottom: 72rpx;
    left: 50%;
    transform: translateX(-50%);
    display: block;
    width: 686rpx;
    margin: 36rpx auto 0 auto;
}
.cancel {
    display: block;
    width: 686rpx;
    margin-top: 24rpx;
}
.cancel.cancel :deep(button) {
    color: #FFFFFF;
}

.navigationBar {
    display: flex;
}

.navigateBack {
    width: max-content;
    height: 100%;
    display: flex;
    align-items: center;
}

.navigateBack::before {
    content: '';
    display: inline-block;
    width: 48rpx;
    height: 48rpx;
    background: center / contain no-repeat;
}

.navigationBar.white .navigateBack::before {
    background-image: url("./arrow_white.svg");
}

</style>
