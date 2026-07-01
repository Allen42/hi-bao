<script setup lang="ts">
import {fetchTopThreeVIPAgents, checkAndTriggerLogin, isWechatMiniProgramPhoneNumberAuthenticated} from "@/services/client";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";
import qs from 'qs'
import consultIcon from "./connection.svg";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError} from "@/services/common";
import {computed} from "vue";

const props = defineProps<{
    agent: Awaited<ReturnType<typeof fetchTopThreeVIPAgents>>[number]
}>()
const serviceScoreGroup = (props.agent.score).split('.')
const serviceScoreBeforeTheDecimalPoint = serviceScoreGroup[0] || '0'
const serviceScoreAfterTheDecimalPoint = serviceScoreGroup[1] || '0'

const navigateToSessionWindow = wrapWithErrorMessage(async () => {
    try {
        await checkAndTriggerLogin();
        if (!isWechatMiniProgramPhoneNumberAuthenticated()) {
            return;
        }
        if(!props.agent.userId) throw new APIError('找不到该代理人ID')
        await uni.navigateTo({url: `/packages/client-side/session/conversation-window/index?${qs.stringify({userId: props.agent.userId})}`})
    } catch (error) {
        console.error(error);
    }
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
    <view :class="['topThreeVipAgentsItem', VIPStatus]">
        <view class="profileAndDetailInfo">
            <navigator :url="`/packages/client-side/session/contact-information/index?${qs.stringify({agentId: agent.id})}`" class="profilePhoto">
                <DefaultAvatarFallback :src="agent.profilePhoto"/>
            </navigator>
            <view class="baseInfo">
                <text class="name">{{ agent.agentName }}</text>
                <view class="workYearAndCustomerCount">
                    <text class="employmentYear">从业{{ agent.employmentYear }}年</text>
                    <text class="customerNumber">{{ agent.customerNumber }}个服务客户</text>
                </view>
                <scroll-view class="scrollImpressionCards" scroll-x>
                    <view class="impressionCards">
                        <text class="impressionCard" v-for="(comment, index) in agent.comments" :key="index">{{ comment }}</text>
                    </view>
                </scroll-view>
            </view>
        </view>
        <view class="scoreAndConnection">
            <view class="serviceScore">
                <text class="serviceScoreBeforeTheDecimalPoint">{{ serviceScoreBeforeTheDecimalPoint }}.</text>
                <text>{{ serviceScoreAfterTheDecimalPoint }}</text>
            </view>
            <StyledButton class="consult" type="primary" size="small" block :icon="consultIcon" @click="navigateToSessionWindow">咨询</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.topThreeVipAgentsItem {
    display: flex;
    justify-content: space-between;
}
.profileAndDetailInfo {
    display: flex;
    align-items: center;
    column-gap: 25rpx;
    flex: 1;
    overflow:hidden;
}
.profilePhoto {
    width: 124rpx;
    height: 124rpx;
    border-radius: 50%;
    background-color: gray;
    position: relative;
}
.profilePhoto :deep(image) {
    width: 100%;
    height: 100%;
    border-radius: 50%;
}

.topThreeVipAgentsItem.basicMember .profilePhoto::after,
.topThreeVipAgentsItem.advancedMember .profilePhoto::after,
.topThreeVipAgentsItem.superMember .profilePhoto::after{
    content: '';
    position: absolute;
    right: 4rpx;
    bottom: 0rpx;
    display: block;
    width: 36rpx;
    height: 44rpx;
    background: no-repeat center / contain;
}

.topThreeVipAgentsItem.basicMember .profilePhoto::after {
    background-image: url("./VIP1.PNG");
}

.topThreeVipAgentsItem.advancedMember .profilePhoto::after {
    background-image: url("VIP2.png");
}

.topThreeVipAgentsItem.superMember .profilePhoto::after {
    background-image: url("VIP3.png");
}
.baseInfo {
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
    flex: 1;
    overflow: hidden;
    height: 134rpx;
}
.name {
    color: #061225;
    font-size: 28rpx;
    display: flex;
    align-items: center;
    column-gap: 4rpx;
    min-height: 48rpx;
}
.workYearAndCustomerCount {
    display: flex;
    align-items: center;
    column-gap: 16rpx;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    min-height: 36rpx;
}
.employmentYear,
.customerNumber {
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
.scrollImpressionCards {
    position: relative;
    min-height: 32rpx;
}
.scrollImpressionCards::after {
    content: '';
    position: absolute;
    right: 0;
    top: 0;
    width: 59rpx;
    height: 32rpx;
    background: url("./mask.svg") no-repeat center / contain;
}
.impressionCards {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    position: relative;
    width: fit-content;
    padding-right: 20rpx;
}
.impressionCard {
    padding: 0 12rpx;
    color: rgba(6, 24, 37, 0.40);
    font-size: 20rpx;
    border-radius: 12rpx;
    background-color: rgba(6, 26, 37, 0.05);
    white-space: nowrap;
}
.serviceScore {
    color: #B89149;
    font-size: 24rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
.serviceScoreBeforeTheDecimalPoint {
    font-size: 32rpx;
}
.connection {
    display: flex;
    justify-content: center;
    align-items: center;
    column-gap: 4rpx;
    font-size: 24rpx;
    color: #fff;
    width: 116rpx;
    height: 52rpx;
    background-color: #06C6D6;
    padding: 0;
    border-radius: 200rpx;
    border: none;
}
.connection::before {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: url("./connection.svg") no-repeat center / contain;
}
.scoreAndConnection {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: flex-end;
}
</style>
