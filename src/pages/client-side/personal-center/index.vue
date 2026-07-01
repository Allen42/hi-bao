<script setup lang="ts">
import MyProfile from "@/components/ClientSide/MyProfile/MyProfile.vue";
import ProtectionIndex from "@/components/ClientSide/ProtectionIndex/ProtectionIndex.vue";
import BrowsingHistory from "@/components/ClientSide/BrowsingHistory/BrowsingHistory.vue";
import PendingOrderSummary from "@/components/ClientSide/PendingOrderSummary/PendingOrderSummary.vue";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import OfficialService from "@/components/OfficialService/OfficialService.vue";
import {onHide, onShareAppMessage} from "@dcloudio/uni-app";
import {wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {provide, reactive} from "vue";
import {providerKey, type ShareInfo} from "@/pages/client-side/home/keyts";
import type {UnwrapInjectionKey} from "@/types/common";
import { hideBubble } from "@/components/ClientSide/GlobalBubble/key"

const shareInfo = reactive<ShareInfo>({
  subtitle: '苔友汇',
  title: '投保有困难？快来看看这个宝藏小程序',
  desc: '',
  imageUrl: '',
  path: 'pages/client-side/home/index'
})

onHide(() => {
    hideBubble()
})

onShareAppMessage(wrapWithLoadingPrompt(async () => {
  await new Promise(resolve => setTimeout(resolve, 500))
  return shareInfo
}))

const setShareInfo: UnwrapInjectionKey<typeof providerKey>['setShareInfo'] = (content) => Object.assign(shareInfo, content)
provide(providerKey, {setShareInfo})
</script>

<template>
    <view class="personalCenter">
        <NavigationBar disabled>我的</NavigationBar>
        <scroll-view class="scrollView" scroll-y>
            <view class="main">
                <MyProfile />
                <ProtectionIndex />
                <BrowsingHistory />
                <PendingOrderSummary />
                <OfficialService />
            </view>
        </scroll-view>
    </view>
</template>

<style scoped>
.personalCenter {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100vh;
    background: linear-gradient(180deg, rgba(12, 183, 197, 0.1) 0%, rgba(255, 255, 255, 0.1) 100%) no-repeat top / 100% 630rpx, #F0F9FA;
}
.scrollView {
    flex: 1;
    overflow: hidden;
}
.main {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 20rpx 0;
    row-gap: 32rpx;
}
</style>
