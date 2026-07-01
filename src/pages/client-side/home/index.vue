<script setup lang="ts">
import AppName from "@/components/AppName/AppName.vue";
import ProtectionIndexTestEntry from "@/components/ClientSide/ProtectionIndexTestEntry/ProtectionIndexTestEntry.vue";
import StarAgents from "@/components/ClientSide/StarAgents/StarAgents.vue";
import WechatOfficialAccountsEntry from "@/components/ClientSide/WechatOfficialAccountsEntry/WechatOfficialAccountsEntry.vue";
import ProductRecommend from "@/components/ClientSide/ProductRecommend/ProductRecommend.vue";
import PopupProtectionIndexTest from "@/components/ClientSide/PopupProtectionIndexTest/PopupProtectionIndexTest.vue";
import PopupAgentAcceptanceNotice from "@/components/ClientSide/PopupAgentAcceptanceNotice/PopupAgentAcceptanceNotice.vue";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import PopupAddPolicy from "@/components/ClientSide/PopupAddPolicy/PopupAddPolicy.vue";
import DailyBenefits from "@/components/ClientSide/DailyBenefits/DailyBenefits.vue";
import BrandValues from "@/components/BrandValues/BrandValues.vue";
import {onBeforeUnmount, onMounted, reactive, ref} from "vue";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import PopupRealNameAuthentication
    from "@/components/ClientSide/PopupRealNameAuthentication/PopupRealNameAuthentication.vue";
// import PopupLoginReminder from "@/components/ClientSide/PopupLoginReminder/PopupLoginReminder.vue";
import {onShareAppMessage, onShow, onHide} from "@dcloudio/uni-app";
import type {ShareInfo} from "@/pages/client-side/home/keyts";
const popupAddPolicy = ref<InstanceType<typeof PopupAddPolicy>>()
const popupProtectionIndexTest = ref<InstanceType<typeof PopupProtectionIndexTest>>()
import { hideBubble } from "@/components/ClientSide/GlobalBubble/key"

let resolve = () => {}
const showPopupProtectionIndexTest = wrapWithErrorMessage(async () => {
    const confirm = await popupProtectionIndexTest.value?.show()
    if(!confirm) return
    const { eventChannel } = await uni.navigateTo({url: `/packages/client-side/account/supplementary-info/index`})
    await new Promise(eventChannel.once.bind(eventChannel, 'showPopupAddPolicy'))
    await new Promise<void>(_resolve => resolve = _resolve)
    await popupAddPolicy.value?.show()
})

const shareInfo = reactive<ShareInfo>({
    subtitle: '苔友汇',
    title: '投保有困难？快来看看这个宝藏小程序',
    desc: '',
    imageUrl: '',
    path: 'pages/client-side/home/index'
})

onShareAppMessage(wrapWithLoadingPrompt(async () => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return shareInfo
}))
const popupRealNameAuthentication = ref<InstanceType<typeof PopupRealNameAuthentication>>()

onMounted(() => {
    uni.$on('showAuthenticationClientPopup', () => {
        popupRealNameAuthentication.value?.showAuthenticationClientPopup?.()
    })
})

onBeforeUnmount(() => {
    uni.$off('showAuthenticationClientPopup')
})


onShow(() => resolve())

onHide(() => {
    hideBubble()
})
</script>

<template>
    <view class="homeContainer">
        <NavigationBar disabled>
            <view class="navBarTitle"><AppName /></view>
        </NavigationBar>
        <scroll-view class="main" scroll-y enable-back-to-top>
            <view class="wrapper">
                <ProtectionIndexTestEntry @clickTestProtectionIndex="showPopupProtectionIndexTest" />
                <StarAgents />
                <WechatOfficialAccountsEntry />
                <ProductRecommend />
                <DailyBenefits />
                <BrandValues />
            </view>
        </scroll-view>
    </view>
    <MessageSubscription />
<!--    <PopupLoginReminder />-->
    <PopupProtectionIndexTest ref="popupProtectionIndexTest"/>
    <PopupAgentAcceptanceNotice />
    <PopupAddPolicy ref="popupAddPolicy"/>
    <PopupRealNameAuthentication ref="popupRealNameAuthentication" />
</template>

<style scoped>
.homeContainer{
    background: linear-gradient(180deg, #02BAC9 6.81%, rgba(12, 183, 197, 0.00) 100%) no-repeat top / 100% 620rpx, #F6F7FA;
    display: flex;
    flex-direction: column;
    height: 100vh;
}
.navBarTitle {
    display: flex;
    align-items: center;
    height: 100%;
    font-size: 40rpx;
    color: white;
    font-weight: bold;
}
.navBarTitle::before {
    content: '';
    display: inline-block;
    width: 60rpx;
    height: 50rpx;
    background: url("./logo.svg") no-repeat center / contain;
}
.main {
    flex: 1;
    overflow: hidden;
}
.wrapper {
    padding: 16rpx 0 40rpx 0;
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
}
</style>
