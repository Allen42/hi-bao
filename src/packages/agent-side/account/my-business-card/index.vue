<script setup lang="ts">
import {provide, reactive, ref} from "vue";
import ClientEvaluation from "@/components/AgentSide/ClientEvaluation/ClientEvaluation.vue";
import AgentProfile from "@/components/AgentSide/AgentProfile/AgentProfile.vue";
import TopThreeProducts from "@/components/AgentSide/TopThreeProducts/TopThreeProducts.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import PopupShareBusinessCard from "@/components/AgentSide/PopupShareBusinessCard/PopupShareBusinessCard.vue";
import PopupToast from "@/components/PopupToast/PopupToast.vue";
import PopupEvaluationDetail from "@/components/AgentSide/PopupEvaluationDetail/PopupEvaluationDetail.vue";
import AgentTagsAndHonours from "@/components/AgentSide/AgentTagsAndHonours/AgentTagsAndHonours.vue";
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue'
import BusinessCardCanvas from "@/components/BusinessCard/BusinessCardCanvas.vue";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {onShareAppMessage} from "@dcloudio/uni-app";
import {providerKey, type ShareInfo} from "@/pages/agent-side/home/keyts";
import type {UnwrapInjectionKey} from "@/types/common";

const shareInfo = reactive<ShareInfo>({
    subtitle: '苔花伴',
    title: '不是你在找客户，是客户在找你',
    desc: '',
    imageUrl: '',
    path: '/pages/agent-side/home/index'
})
const popupShareBusinessCard = ref<InstanceType<typeof PopupShareBusinessCard>>()
const businessCardCanvas = ref<InstanceType<typeof BusinessCardCanvas>>()
const popupEvaluationDetail = ref<InstanceType<typeof PopupEvaluationDetail>>()
const popupToast = ref<InstanceType<typeof PopupToast>>()

const businessCardImage = ref('')
const showPopupShareBusinessCard = wrapWithErrorMessage(async () => {
    if(!businessCardImage.value) {
        const imageDataUrl = await wrapWithLoadingPrompt(
            async () => await businessCardCanvas.value?.generateBusinessCard()
        )()
        if(!imageDataUrl) throw new Error('名片生成失败')
        businessCardImage.value = imageDataUrl
    }
    await popupShareBusinessCard.value?.show(businessCardImage.value)
})

const showEvaluationDetail = wrapWithErrorMessage(async () => {
    await popupEvaluationDetail.value?.show()
})

onShareAppMessage(wrapWithLoadingPrompt(async () => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return shareInfo
}))

const setShareInfo: UnwrapInjectionKey<typeof providerKey>['setShareInfo'] = (content) => Object.assign(shareInfo, content)
provide(providerKey, {setShareInfo})
</script>

<template>
    <view class="myBusinessCard">
        <NavigationBar>我的名片</NavigationBar>
        <scroll-view class="scrollView" scroll-y>
            <view class="main">
                <AgentProfile @completeUploadProfilePhoto="popupToast?.show({title: '保存成功'})"/>
                <AgentTagsAndHonours />
                <ClientEvaluation @onEvaluationClick="showEvaluationDetail" />
                <TopThreeProducts />
            </view>
        </scroll-view>
        <view class="footer">
            <StyledButton class="shareBusinessCard" size="large" type="primary" block @click="showPopupShareBusinessCard">分享名片</StyledButton>
        </view>
    </view>
    <PopupShareBusinessCard ref="popupShareBusinessCard" />
    <BusinessCardCanvas ref="businessCardCanvas"/>
    <PopupEvaluationDetail ref="popupEvaluationDetail" />
    <PopupToast ref="popupToast" />
</template>

<style scoped>
.myBusinessCard {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.main {
    height: 100%;
    background: linear-gradient(180deg, #FFF 0%, #F7F8FB 100%);
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 24rpx 0;
    box-sizing: border-box;
}

.footer {
    padding: 24rpx 32rpx calc(env(safe-area-inset-bottom) + 24rpx) 32rpx;
    background-color: #fff;
}
</style>
