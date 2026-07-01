<script setup lang="ts">
import {onMounted, reactive} from "vue";
import RecommendAgentItem from "@/components/ClientSide/RecommendAgentItem/RecommendAgentItem.vue";
import {fetchRecommendAgentsInProtectionIndexDetailPage} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import bustShot from './bustShot.png'

const recommendAgentsInProtection = reactive<Awaited<ReturnType<typeof fetchRecommendAgentsInProtectionIndexDetailPage>>>({
    insuranceTypes: [],
    recommendAgents: []
})

onMounted(wrapWithErrorMessage(async () => {
    Object.assign(recommendAgentsInProtection, await fetchRecommendAgentsInProtectionIndexDetailPage())
}))
</script>

<template>
    <view class="layout" v-if="recommendAgentsInProtection.insuranceTypes.length > 0">
        <view class="recommendAgents">
            <view class="header">
                <view class="description">
                    <text>根据大数据比对，我们为您当前保障薄弱的</text>
                    <text v-for="(type, index) in recommendAgentsInProtection.insuranceTypes" :key="index">
                        <text class="highlight">{{ type }}</text>
                        <text v-if="index < Number(recommendAgentsInProtection.insuranceTypes?.length) - 1">、</text>
                    </text>
                    <text>进行专业代理人推荐，他们会为你的薄弱环境提供专业的优化计划。</text>
                </view>
                <image class="bustShot" :src="bustShot"></image>
            </view>
            <view class="recommendAgentsContainer">
                <view v-for="(item, index) in recommendAgentsInProtection.recommendAgents" :key="index">
                    <view class="insuranceTypesTitle">{{item.insuranceType}}</view>
                    <RecommendAgentItem :recommendAgent="item" />
                </view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.layout {
    padding: 0 24rpx;
    box-sizing: border-box;
}
.recommendAgents {
    padding: 32rpx 24rpx;
    box-sizing: border-box;
    border-radius: 20rpx;
    border: 2rpx solid #FFFFFF;
    background: linear-gradient(0deg, #FFF 84.95%, rgba(255, 255, 255, 0.50) 100%);
}
.header {
    display: flex;
}
.description {
    flex: 1;
    align-self: flex-start;
    min-height: 200rpx;
    padding: 24rpx 60rpx 24rpx 24rpx;
    box-sizing: border-box;
    color: rgba(6, 20, 37, 0.60);
    font-size: 24rpx;
    line-height: 36rpx;
    background: url("./bubble.svg") no-repeat left top / 100% 100%;
}
.description:before {
    content: '';
    float: left;
    width: 34rpx;
    height: 25rpx;
    margin-right: 16rpx;
    background: url("./quotationMarks.svg") no-repeat center / contain;
}
.highlight {
    color: #F84F52;
}
.bustShot {
    width: 174rpx;
    height: 373rpx;
    min-width: 174rpx;
    margin-top: -32rpx;
}
.recommendAgentsContainer {
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    border-radius: 20rpx;
    background: linear-gradient(0deg, #EBF8FF 67.03%, rgba(235, 248, 255, 0.70) 85.13%);
    backdrop-filter: blur(8rpx);
    padding: 24rpx 0;
    box-sizing: border-box;
    margin-top: -120rpx;
}
.insuranceTypesTitle {
    display: flex;
    align-items: center;
    column-gap: 32rpx;
    font-size: 28rpx;
    font-weight: bold;
    line-height: 44rpx;
    margin-bottom: 24rpx;
}
.insuranceTypesTitle::before {
    content: '';
    width: 10rpx;
    height: 38rpx;
    background-color: #2CA4E8;
    border-radius: 0 8rpx 8rpx 0;
}
</style>
