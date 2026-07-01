<script setup lang="ts">
import {ref, onMounted, reactive} from "vue";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import InsuranceRecommendationItem from "@/components/ClientSide/InsuranceRecommendationItem/InsuranceRecommendationItem.vue";
import {fetchInsuranceRecommendations} from "@/services/client";
import {wrapWithErrorMessage, wrapWithPendingTime} from "@/components/ErrorMessage";
import EmptyData from "@/components/EmptyData/EmptyData.vue";

const props = defineProps<{
    productType: string | null
}>()
const insuranceRecommendations = reactive<Partial<Awaited<ReturnType<typeof fetchInsuranceRecommendations>>>>({
    isEmpty: false
})
const isPullToRefresh = ref(false)
const onPullDownRefresh = wrapWithErrorMessage(async () => {
    isPullToRefresh.value = true
    try {
        Object.assign(insuranceRecommendations, await wrapWithPendingTime(
            () => fetchInsuranceRecommendations(props.productType || ''),
            1000
        )())
    } finally {
        isPullToRefresh.value = false
    }
})

onMounted(wrapWithErrorMessage(async () => {
    Object.assign(insuranceRecommendations, await fetchInsuranceRecommendations(props.productType || ''))
}))
</script>

<template>
    <view class="insuranceCompletionRecommendations">
        <NavigationBar>保障补全推荐</NavigationBar>
        <view class="header">
            <view class="recommendations">
                <view class="content">
                    <view class="title">根据当前您的保障指数</view>
                    <text class="instructions">我们从专业代理人推荐的保险众匹配到如下保险方案供你选择：</text>
                </view>
            </view>
        </view>
        <scroll-view class="main" scroll-y enable-back-to-top @refresherrefresh="onPullDownRefresh"
                     refresher-enabled :refresher-triggered="isPullToRefresh">
            <view class="insuranceRecommendations" v-if="!insuranceRecommendations.isEmpty">
                <InsuranceRecommendationItem
                    v-for="(insuranceRecommendation, index) in insuranceRecommendations.recommendations"
                    :key="index" :insuranceRecommendation="insuranceRecommendation"
                />
            </view>
            <EmptyData description="暂无推荐" backgroundType="grey" v-else />
        </scroll-view>
    </view>

</template>

<style scoped>
.insuranceCompletionRecommendations {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100vh;
    background: linear-gradient(180deg, #E9F6FB 27.26%, #F6F7FA 114.77%),
                url("./backgroundLightSource.png") no-repeat top right / 415rpx 383rpx;
}
.main {
    flex: 1;
    overflow: hidden;
}
.header{
    padding: 20rpx 32rpx;
}
.recommendations {
    display: flex;
    padding: 16rpx 28rpx;
    box-sizing: border-box;
    align-items: center;
    gap: 20rpx;
    border-radius: 20rpx;
    border: 2rpx solid #FFFFFF;
}
.recommendations:before {
    content: '';
    width: 132rpx;
    height: 116rpx;
    background: url("./safeguard.png") no-repeat center / contain;
}
.content {
    flex: 1;
}
.title {
    color: #1C8AD9;
    font-size: 28rpx;
    line-height: 44rpx;
}
.instructions {
    font-size: 24rpx;
    line-height: 36rpx;
}
.insuranceRecommendations{
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    padding-bottom: calc(env(safe-area-inset-bottom) + 120rpx);
    box-sizing: border-box;
}
</style>
