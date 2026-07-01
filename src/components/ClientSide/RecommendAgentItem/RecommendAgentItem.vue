<script setup lang="ts">
import {computed} from "vue";
import {fetchRecommendAgentsInProtectionIndexDetailPage} from "@/services/client";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError} from "@/services/common";
import qs from "qs";

const props = defineProps<{
    recommendAgent: Partial<Awaited<ReturnType<typeof fetchRecommendAgentsInProtectionIndexDetailPage>>['recommendAgents'][number]>
}>()
const scoreParts = computed(() => {
    const numberString = props?.recommendAgent.score?.toString() || '0.00'
    numberString.split(".")
    return {integer: numberString.split(".")[0], decimal: numberString.split(".")[1]}
})
const navigateToSessionWindow = wrapWithErrorMessage(async () => {
    if(!props.recommendAgent.userId) throw new APIError('找不到该代理人ID')
    await uni.navigateTo({url: `/packages/client-side/session/conversation-window/index?${qs.stringify({userId: props.recommendAgent.userId})}`})
})
</script>

<template>
    <view class="layout">
        <view class="recommendAgent">
            <view :class="['recommendAgentInfo', {
                'vip': recommendAgent.isVip,
                'completedRealNameAuthentication': recommendAgent.hasAuthentication
            }]">
                <view class="profilePhotoContainer">
                    <image class="profilePhoto" :src="recommendAgent.avatar" />
                </view>
                <view class="agentInfo">
                    <view class="agentNameAndScore">
                        <view class="agentName">{{ recommendAgent.agentName }}</view>
                        <view class="score">
                            评分
                            <text class="scoreHighlight">
                                {{scoreParts.integer}}.<text class="decimal">{{scoreParts.decimal}}</text>
                            </text>
                        </view>
                    </view>
                    <view class="categoryTags">
                        <text class="tag" v-for="(comment, index) in recommendAgent.tags" :key="index">{{comment}}</text>
                    </view>
                </view>
            </view>
            <StyledButton class="consult" type="primary" block @click="navigateToSessionWindow">免费咨询</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.layout {
    padding: 0 24rpx;
    box-sizing: border-box;
}
.recommendAgent {
    padding: 20rpx 16rpx;
    box-sizing: border-box;
    background: #FFFFFF;
    border-radius: 20rpx;
}
.recommendAgentInfo {
    display: flex;
    align-items: center;
    column-gap: 20rpx;
    margin-bottom: 20rpx;
}
.profilePhotoContainer {
    position: relative;
    width: 100rpx;
    height: 100rpx;
}
.agentItem.vip .profilePhotoContainer:after {
    content: '';
    position: absolute;
    right: 0;
    bottom: 0;
    display: block;
    width: 30rpx;
    height: 30rpx;
    background: url("vip.svg") no-repeat center / contain;
}
.profilePhoto {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background-color: gray;
}
.agentInfo{
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    row-gap: 12rpx;
    flex: 1;
}
.agentNameAndScore {
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.agentName {
    display: flex;
    align-items: center;
    justify-content: center;
    column-gap: 4rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 48rpx;
    font-size: 32rpx;
    font-weight: bold;
}
.agentName:after {
    content: '未实名';
    height: 32rpx;
    line-height: 32rpx;
    padding: 0 12rpx;
    color: #4688B8;
    font-size: 20rpx;
    border-radius: 12rpx;
    font-weight: normal;
    background: #E8F5FF;
}
.starAgentItem.completedRealNameAuthentication .agentName:after{
    content: '已实名';
}
.score{
    display: flex;
    align-items: center;
    min-width: max-content;
    column-gap: 4rpx;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
.scoreHighlight{
    color: #B89149;
    font-size: 32rpx;
    line-height: 48rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
.decimal{
    font-size: 26rpx;
    line-height: 38rpx;
}
.categoryTags {
    display: flex;
    column-gap: 8rpx;
    flex-wrap: wrap;
}
.tag {
    color: rgba(6, 24, 37, 0.40);
    font-size: 20rpx;
    line-height: 32rpx;
    padding: 0 12rpx;
    border-radius: 12rpx;
    background: rgba(6, 26, 37, 0.05);
}
.consult {
    display: block;
    width: 352rpx;
    height: 80rpx;
    margin: auto;
}
</style>
