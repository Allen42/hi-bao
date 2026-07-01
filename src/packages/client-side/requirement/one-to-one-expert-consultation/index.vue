<script setup lang="ts">
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import ExpertConsultationItem from "@/components/ClientSide/ExpertConsultationItem/ExpertConsultationItem.vue";
import {onMounted, reactive, ref} from "vue";
import {fetchExpertConsultations} from "@/services/client";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import EmptyData from "@/components/EmptyData/EmptyData.vue";
import {wrapWithRateLimitError} from "@/services/common";
import PopupPriceDescription from "@/components/ClientSide/PopupPriceDescription/PopupPriceDescription.vue";

const expertConsultations = reactive<Partial<Awaited<ReturnType<typeof fetchExpertConsultations>>>>({})
const updateExpertConsultations = wrapWithLoadingPrompt(async () => {
    Object.assign(expertConsultations, await fetchExpertConsultations())
})
const popupPriceDescription = ref<InstanceType<typeof PopupPriceDescription>>()

const change = wrapWithRateLimitError(wrapWithErrorMessage(async () => {
    await updateExpertConsultations()
}))

onMounted(wrapWithErrorMessage(async () => {
    await updateExpertConsultations()
}))
</script>

<template>
    <view class="oneToOneExpertConsultation">
        <NavigationBar>1v1专家咨询</NavigationBar>
        <scroll-view class="scrollContainer" scroll-y enable-back-to-top>
            <view class="main">
                <ExpertConsultationItem
                    v-for="(consultation, index) in expertConsultations.consultations"
                    @showPopupPriceDescription="popupPriceDescription?.show()"
                    :key="index" :consultation="consultation" @purchased="updateExpertConsultations"/>
                <EmptyData backgroundType="grey" v-if="expertConsultations.isEmpty" />
            </view>
        </scroll-view>
        <button class="change" @click="change">换一换</button>
    </view>
    <PopupPriceDescription ref="popupPriceDescription" />
</template>

<style scoped>
.oneToOneExpertConsultation{
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100vh;
    background: #F6F7FA;
}
.scrollContainer {
    flex: 1;
    overflow: hidden;
}
.main{
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    box-sizing: border-box;
    padding: 32rpx 32rpx calc(env(safe-area-inset-bottom) + 280rpx) 32rpx;
}
.change {
    position: absolute;
    bottom: calc(env(safe-area-inset-bottom) + 83rpx);
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    justify-content: center;
    align-items: center;
    column-gap: 20rpx;
    width: 360rpx;
    height: 128rpx;
    color: #FFFFFF;
    font-size: 40rpx;
    font-weight: bold;
    border-radius: 99rpx;
    border: 6rpx solid #FFFFFF;
    background: radial-gradient(116.9% 73.81% at 7.78% 29.3%, rgba(4, 187, 245) 0%, rgba(18, 131, 235) 100%);
    backdrop-filter: blur(6rpx);
}
.change:before {
    content: '';
    width: 56rpx;
    height: 56rpx;
    background: url("./change.svg") no-repeat center / contain;
    transition: .5s all;
    transform: rotate(0deg);
}
.change:active:before {
    transition: 0s all;
    transform: rotate(-360deg);
}
</style>
