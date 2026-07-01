<script setup lang="ts">
import {onShow} from "@dcloudio/uni-app";
import {computed, onMounted, reactive} from "vue";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";
import {fetchAgentProfileSummary} from "@/services/agent";
import ellipsisAvatar from './ellipsisAvatar.svg'
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import defaultAvatar from './defaultAvatar.svg'

// let resolve = () => {}

const agentProfileSummary = reactive<Awaited<ReturnType<typeof fetchAgentProfileSummary>>>({
    profilePhoto: '', name: '', isVip: false, personalTags: [], personalIntroduction: '', customerCount: 0,
    visitorCountText: '', visitorAvatars: [], isVisitorCountOverThree: false, isIncompleteProfile: false, userType: 0
})

const onFetchAgentProfileSummary = wrapWithErrorMessage(async () => {
    Object.assign(agentProfileSummary, await fetchAgentProfileSummary())
})

const toPersonalSetting = async () => {
    const {eventChannel} = await uni.navigateTo({url: "/packages/agent-side/account/settings/index"})
    await new Promise<void>(eventChannel.once.bind(eventChannel, 'personalInfoSubmit'))
    // await new Promise<void>(_resolve => resolve = _resolve)
    await onFetchAgentProfileSummary()
}

onShow(onFetchAgentProfileSummary)
onMounted(onFetchAgentProfileSummary)
const VIPStatus = computed(() => {
    switch (agentProfileSummary.userType) {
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
    <view :class="['agentProfileSummary', VIPStatus]">
        <view class="header">
            <DefaultAvatarFallback class="profilePhoto" :src="agentProfileSummary.profilePhoto" />
            <view class="content">
                <text class="name">{{agentProfileSummary.name}}</text>
                <view class="modifyProfile" v-if="!agentProfileSummary.isIncompleteProfile" @click="toPersonalSetting">修改资料</view>
            </view>
        </view>
        <view class="main">
            <template v-if="!agentProfileSummary.isIncompleteProfile">
                <view class="introduction">{{agentProfileSummary.personalIntroduction}}</view>
                <view class="personalTags">
                    <view class="personalTag" v-for="(personalTag, index) in agentProfileSummary.personalTags" :key="index">{{personalTag}}</view>
                </view>
            </template>
            <StyledButton class="completeProfile" v-else type="primary" block @click="toPersonalSetting">完善资料</StyledButton>
            <view class="visitorInformation">
                <view class="visitor">
                    <view class="visitorAvatars">
                        <image class="visitorAvatar" v-for="(visitorAvatar, index) in agentProfileSummary.visitorAvatars" :key="index" :src="visitorAvatar || defaultAvatar"/>
                        <image v-if="agentProfileSummary.isVisitorCountOverThree" class="ellipsisAvatar" :src="ellipsisAvatar"/>
                    </view>
                    <text class="visitorCount">{{agentProfileSummary.visitorCountText}}</text>
                    <navigator class="detail" url="/packages/agent-side/account/visitor-data/index">详细...</navigator>
                </view>
                <view class="customerCount">
                    <text class="numeric">{{agentProfileSummary.customerCount}}</text>
                    <text>获客数量</text>
                </view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.agentProfileSummary {
    padding: 24rpx;
    border-radius: 32rpx;
    border: 2rpx solid #fff;
    background: linear-gradient(100deg, #FFF 17.95%, #FFF 17.96%, #F0FCFF 47.8%, #EBFEFE 97.6%);
    display: flex;
    flex-direction: column;
    margin: -50rpx 24rpx 60rpx;
    box-shadow: 0 60rpx 110rpx 0 rgba(200, 228, 248, .7);
}

.header {
    display: flex;
    justify-content: space-between;
    column-gap: 22rpx;
}

.profilePhoto {
    border-radius: 50%;
    border: 4rpx solid #fff;
    box-shadow: 0 0 8rpx 0 rgba(34, 82, 197, 0.25);
    width: 124rpx;
    height: 124rpx;
    box-sizing: border-box;
    overflow: hidden;
    margin-top: -50rpx;
}

.profilePhoto :deep(image) {
    width: 100%;
    height: 100%;
}

.content {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: fit-content;
}

.name {
    flex: 1;
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    font-size: 40rpx;
    color: #061225;
    height: fit-content;
}

.agentProfileSummary.basicMember .name::after,
.agentProfileSummary.advancedMember .name::after,
.agentProfileSummary.superMember .name::after{
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 44rpx;
    background: no-repeat center / contain;
}

.agentProfileSummary.basicMember .name::after {
    background-image: url("./VIP1.PNG");
}

.agentProfileSummary.advancedMember .name::after {
    background-image: url("VIP2.png");
}

.agentProfileSummary.superMember .name::after {
    background-image: url("VIP3.png");
}

.modifyProfile {
    border-radius: 20rpx;
    border: 2rpx solid #FFF;
    background: linear-gradient(134deg, #FFF 42.77%, rgba(255, 255, 255, 0.00) 106.84%);
    padding: 6rpx 24rpx;
    height: fit-content;
    font-size: 24rpx;
    color: rgba(6, 20, 37, 0.80);
}

.main {
    display: flex;
    flex-direction: column;
    row-gap: 20rpx;
    margin: 5rpx 0 0 10rpx;
}

.introduction {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
}

.personalTags {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.personalTag {
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
    padding: 0 12rpx;
    background-color: rgba(6, 26, 37, 0.05);
    border-radius: 12rpx;
}

.completeProfile {
    display: block;
    width: 240rpx;
    margin: auto;
}

.visitorInformation {
    display: flex;
    justify-content: space-between;
}

.visitor {
    flex: 1;
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.visitorAvatars {
    display: flex;
    align-items: center;
}

.visitorAvatar {
    width: 36rpx;
    height: 36rpx;
    border-radius: 50%;
    border: 2rpx solid #fff;
    box-sizing: border-box;
}

.visitorAvatar:nth-child(n + 1) {
    margin-left: -12rpx;
    position: relative;
    z-index: 1;
}

.ellipsisAvatar {
    width: 36rpx;
    height: 36rpx;
    border-radius: 50%;
    margin-left: -12rpx;
    position: relative;
    z-index: 1;
}

.visitorCount {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.detail {
    border-radius: 200rpx;
    border: 2rpx solid #FFF;
    background: linear-gradient(134deg, #FFF 42.77%, rgba(255, 255, 255, 0.00) 106.84%);
    padding: 0 12rpx;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
}

.customerCount {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
}

.numeric {
    font-size: 32rpx;
    line-height: 48rpx;
}
</style>
