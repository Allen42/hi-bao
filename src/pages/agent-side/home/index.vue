<script setup lang="ts">
import {getCurrentInstance, provide, reactive, ref, onMounted, onBeforeUnmount} from "vue";
import FunctionEntries from "@/components/AgentSide/FunctionEntries/FunctionEntries.vue";
import WechatOfficialAccountsEntry from "@/components/ClientSide/WechatOfficialAccountsEntry/WechatOfficialAccountsEntry.vue";
import ContactTheOfficial from "@/components/ContactTheOfficial/ContactTheOfficial.vue";
import HeadSection from "@/components/AgentSide/HeadSection/HeadSection.vue";
import AgentProfileSummary from "@/components/AgentSide/AgentProfileSummary/AgentProfileSummary.vue";
import InsuranceProductsManagementSummary from "@/components/AgentSide/InsuranceProductsManagementSummary/InsuranceProductsManagementSummary.vue";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import {onShareAppMessage} from "@dcloudio/uni-app";
import {providerKey, type ShareInfo} from "./keyts";
import type {UnwrapInjectionKey} from "@/types/common";
import {wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import BusinessCardScrollView from "@/components/BusinessCard/BusinessCardScrollView.vue";
import SharePoster from '@/components/SharePoster/SharePoster.vue';
import PopupPerfectInformation from "@/components/AgentSide/PopupPerfectInformation/PopupPerfectInformation.vue";
import {getMiniAppQRCode} from "@/services/agent";
import shareAgentPostGround from './shareAgentPosterGround.png'

const shareInfo = reactive<ShareInfo>({
  subtitle: '苔花伴',
  title: '不是你在找客户，是客户在找你',
  desc: '',
  imageUrl: shareAgentPostGround,
  path: '/pages/agent-side/home/index'
})
const navigationBarMenuVisible = ref(false)
const qrCode = ref()
const instance = getCurrentInstance()
const onScroll = async () => {
    const query = uni.createSelectorQuery().in(instance?.proxy)
    const result = await new Promise(resolve => query.select('#agentProfileSummary').boundingClientRect(resolve).exec())
    const {top} = result as Required<Pick<UniNamespace.NodeInfo, 'top'>>
    navigationBarMenuVisible.value = top <= 10
}

onShareAppMessage(wrapWithLoadingPrompt(async () => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return shareInfo
}))

const posterRef = ref<InstanceType<typeof SharePoster>>()

const showPoster = async () => {
  if (posterRef.value) {
    qrCode.value = await getMiniAppQRCode({pagePath: 'pages/agent-side/home/index', platformType: 1})
    await posterRef.value.showPosterPreview()
  }
}

const setShareInfo: UnwrapInjectionKey<typeof providerKey>['setShareInfo'] = (content) => Object.assign(shareInfo, content)
provide(providerKey, {setShareInfo})

const insuranceSummaryRef = ref<InstanceType<typeof InsuranceProductsManagementSummary>>()

onMounted(() => {
    uni.$on('showAuthenticationPopup', () => {
        insuranceSummaryRef.value?.showAuthenticationPopup?.()
    })
})

onBeforeUnmount(() => {
    uni.$off('showAuthenticationPopup')
})
</script>

<template>
    <NavigationBar :class="['navigationBar', {'visible': navigationBarMenuVisible}]">
        <template #aside>
            <view class="navigationBarMenu">
                <navigator class="myWallet" url="/packages/agent-side/finance/my-wallet/index"/>
                <navigator class="subscriptionManagement" url="/packages/agent-side/account/message-subscription/index"/>
                <navigator class="settings" url="/packages/agent-side/account/settings/index"/>
            </view>
        </template>
    </NavigationBar>
    <BusinessCardScrollView refresher-background="rgba(6, 18, 37, 0.80)" @scroll="onScroll">
        <view class="main">
            <HeadSection @shareClick="showPoster" />
            <AgentProfileSummary id="agentProfileSummary" />
            <view class="wechatOfficialAccountsEntry">
                <WechatOfficialAccountsEntry />
            </view>
            <FunctionEntries />
            <InsuranceProductsManagementSummary ref="insuranceSummaryRef" />
            <ContactTheOfficial />
        </view>
    </BusinessCardScrollView>
    <PopupPerfectInformation />
    <SharePoster
        ref="posterRef"
        :share-info="{
            subtitle: '苔花伴',
            title: '不是你在找客户，是客户在找你',
            desc: '',
            imageUrl: '',
            path: '/pages/agent-side/home/index'
        }"
        :qr-code-url="qrCode"
        :mini-app-params ="{
          platformType: 1,
          pagePath: 'pages/agent-side/home/index'
        }"
    />
</template>

<style scoped>
.main {
    height: 100%;
    background: #fff;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    padding-bottom: 24rpx;
}
.navigationBar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 10;
    transition: all .3s;
    pointer-events: none;
}
.navigationBar.visible {
    background-color: #FFFFFF;
    pointer-events: auto;
}
.navigationBarMenu {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    column-gap: 36rpx;
    padding-left: 35rpx;
    height: 100%;
    visibility: hidden;
}
.navigationBarMenu .myWallet,
.navigationBarMenu .subscriptionManagement,
.navigationBarMenu .settings {
    width: 42rpx;
    height: 42rpx;
    flex-shrink: 0;
    background: no-repeat center / contain;
}

.navigationBarMenu .myWallet {
    background-image: url("myWalletInBlack.svg");
}
.navigationBarMenu .subscriptionManagement {
    background-image: url("subscriptionManagementInBlack.svg");
}
.navigationBarMenu .settings {
    background-image: url("settingsInBlack.svg");
}
.navigationBar.visible .navigationBarMenu {
    visibility: visible;
}
.wechatOfficialAccountsEntry {
    margin: -36rpx auto 24rpx;
}
</style>
