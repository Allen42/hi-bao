<script setup lang="ts">
import {computed} from "vue";
import {type fetchStarAgents} from "@/services/client";
import consultIcon from './consult.svg'
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";
import qs from 'qs'
import {APIError} from "@/services/common";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const props = defineProps<{
    agent: Partial<Awaited<ReturnType<typeof fetchStarAgents>>['agents'][number]>
    showDistance?: boolean
}>()
const scoreParts = computed(() => {
    const numberString = props?.agent.score?.toString() || '0.00'
    numberString.split(".")
    return {integer: numberString.split(".")[0], decimal: numberString.split(".")[1]}
})
const navigateToSessionWindow = wrapWithErrorMessage(async () => {
    if (!props.agent.userId) throw new APIError('找不到该代理人ID')
    await uni.navigateTo({url: `/packages/client-side/session/conversation-window/index?${qs.stringify({ userId: props.agent.userId })}`});
})
const VIPStatus = computed(() => {
    switch (props.agent.userType) {
        case 0:
            return ''
        case 1:
            return 'basicMember'
        case 2:
            return 'advancedMember'
        case 3:
            return 'superMember'
        default:
            return ''
    }
})
</script>

<template>
    <view :class="['starAgentItem', VIPStatus, {
        'completedRealNameAuthentication': agent.isCompleteRealNameAuthentication,
        showDistance
    }]">
        <view class="agentInfo">
            <navigator class="profilePhotoContainer" :url="`/packages/client-side/session/contact-information/index?${qs.stringify({agentId: agent.id})}`">
                <DefaultAvatarFallback class="profilePhoto" :src="agent.profilePhoto" />
            </navigator>
            <view class="info">
                <view class="agentName">{{agent.agentName}}</view>
                <view class="customerNumber">{{`${agent.customerNumber} `}}个服务客户</view>
                <view class="comments">
                    <text v-for="(comment, index) in agent.comments" :key="index">{{comment}}</text>
                </view>
            </view>
        </view>
        <view class="evaluateAndConsult">
            <view class="scoreAndDistance">
                <view class="score">
                    评分<text class="scoreHighlight">{{scoreParts.integer}}.<text class="decimal">{{scoreParts.decimal}}</text></text>
                </view>
                <view class="distance" v-if="showDistance">{{agent.distanceText}}</view>
            </view>
            <StyledButton class="consult" type="primary" size="small" block :icon="consultIcon" @click="navigateToSessionWindow">咨询</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.starAgentItem {
    display: flex;
    justify-content: space-between;
    column-gap: 30rpx;
    font-size: 24rpx;
    padding: 20rpx 0;
}
.profilePhotoContainer {
    position: relative;
    width: 100rpx;
    height: 100rpx;
}
.starAgentItem.basicMember .profilePhotoContainer::after,
.starAgentItem.advancedMember .profilePhotoContainer::after,
.starAgentItem.superMember .profilePhotoContainer::after{
    content: '';
    position: absolute;
    right: 0rpx;
    bottom: -6rpx;
    display: block;
    width: 36rpx;
    height: 44rpx;
    background: no-repeat center / contain;
}

.starAgentItem.basicMember .profilePhotoContainer::after {
    background-image: url("./VIP1.PNG");
}

.starAgentItem.advancedMember .profilePhotoContainer::after {
    background-image: url("VIP2.png");
}

.starAgentItem.superMember .profilePhotoContainer::after {
    background-image: url("VIP3.png");
}
.profilePhoto :deep(image) {
    width: 100%;
    height: 100%;
    border-radius: 50%;
}
.agentInfo{
    display: flex;
    align-items: center;
    flex: 1;
    column-gap: 20rpx;
}
.info {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
    height: 124rpx;
}
.agentName {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
    width: 100%;
    min-height: 48rpx;
}
.agentName:after {
    content: '未实名';
    padding: 0 12rpx;
    color: #4688B8;
    font-size: 20rpx;
    line-height: 32rpx;
    border-radius: 12rpx;
    background: #E8F5FF;
}
.starAgentItem.completedRealNameAuthentication .agentName:after{
    content: '已实名';
}
.customerNumber {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    margin-bottom: 8rpx;
    min-height: 36rpx;
}
.evaluateAndConsult {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: space-between;
}
.scoreAndDistance{
    display: flex;
    align-items: center;
    column-gap: 12rpx;
}
.score {
    display: flex;
    align-items: center;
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
.starAgentItem.showDistance .scoreHighlight,
.starAgentItem.showDistance .decimal{
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
}
.distance {
    display: flex;
    align-items: center;
    column-gap: 12rpx;
    font-size: 24rpx;
    line-height: 36rpx;
    color: #B89149;
}
.distance::before {
    content: '';
    display: inline-block;
    width: 2rpx;
    height: 20rpx;
    background-color: rgba(6, 26, 37, 0.20);
}
.consult {
    display: block;
    width: 120rpx;
    height: 52rpx;
}
.consult:before{
    content: '';
    width: 28rpx;
    height: 28rpx;
    background: url("./consult.svg") no-repeat center / contain;
}
.comments > text{
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20rpx;
    border-radius: 200rpx;
}

.comments {
    display: flex;
    column-gap: 8rpx;
    flex-wrap: wrap;
    min-height: 32rpx;
}
.comments > text {
    color: rgba(6, 24, 37, 0.40);
    font-size: 20rpx;
    line-height: 32rpx;
    padding: 0 12rpx;
    border-radius: 12rpx;
    background: rgba(6, 26, 37, 0.05);
}
</style>
