<script setup lang="ts">
import qs from "qs"
import {reactive, ref} from "vue";
import {onShow, onHide} from "@dcloudio/uni-app";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {
    acceptRequestToReceiveRequirement,
    queryAgentWhoHasAcceptedRequirement,
    refuseRequestToReceiveRequirement
} from "@/services/client";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";
import { showBubble } from "@/components/ClientSide/GlobalBubble/key"

const agent = reactive<Partial<Awaited<ReturnType<typeof queryAgentWhoHasAcceptedRequirement>>>>({})
const slideUp = ref<InstanceType<typeof SlideUp>>()

const startPolling = async () => {
    let unmounted = false
    onHide(() => unmounted = true)
    while (!unmounted) {
        try { Object.assign(agent, await queryAgentWhoHasAcceptedRequirement())} catch {}
        if (agent.hasNotUnreceivedRequirement || agent.isReceived) break
        await new Promise(resolve => setTimeout(resolve, 4000))
    }
    if (!agent.isReceived) return
    try {await uni.hideTabBar()} catch {}
    const confirm = await slideUp.value?.show()
    try {await uni.showTabBar()} catch {}
    if (confirm) {
        await wrapWithLoadingPrompt(async () => {
            await acceptRequestToReceiveRequirement()
            await uni.navigateTo({url: `/packages/client-side/session/conversation-window/index?${qs.stringify({userId: agent.userId})}`})
        })()
    } else await refuseRequestToReceiveRequirement()
}

const toBusinessCard = async () => {
    slideUp?.value?.hide()
    await uni.navigateTo({url : `/packages/client-side/session/contact-information/index?${qs.stringify({agentId: agent.agentId})}`})
}

const closePopup = () => {
    slideUp.value?.hide()
    showBubble("您稍后可以在这里联系专属顾问")
}

onShow(wrapWithErrorMessage(startPolling))
</script>

<template>
    <SlideUp ref="slideUp" :closable="false">
        <view class="popupAgentOrderPickupNotification">
            <view class="close" @click="closePopup"></view>
            <view class="title">代理人接单啦</view>
            <view :class="['agentItem', {
                'vip': agent.isVIP
            }]">
                <view class="profilePhotoContainer">
                    <DefaultAvatarFallback class="profilePhoto" :src="agent.avatar" />
                </view>
                <view class="agentInfo">
                    <view class="agentNameAndScore">
                        <view class="agentName">
                            <view>{{ agent.realName }}</view>
                            <view v-if="agent.isCompleteRealNameAuthentication" class="completedRealNameAuthentication">已实名</view>
                            <view v-if="agent.isProfessionalCertification" class="professionalCertification">已专业认证</view>
                        </view>
                        <view class="score">
                            评分
                            <text class="scoreHighlight">
                                {{ agent.score?.split('.').shift() }}.<text class="decimal">{{ agent.score?.split('.').pop() }}</text>
                            </text>
                        </view>
                    </view>
                    <view class="categoryTagsAndCustomerNumber">
                        <view class="categoryTags">
                            <text class="tag" v-for="(tag, index) in agent.tags" :key="index">{{tag}}</text>
                        </view>
                        <StyledButton class="business" block size="small" @click="toBusinessCard">查看名片</StyledButton>
                    </view>
                </view>
            </view>
            <view class="greetingMessage">{{ agent.greeting }}</view>
            <StyledButton class="consult" type="intense" block size="large" @click="slideUp?.hide(true)">咨询保险计划</StyledButton>
        </view>
    </SlideUp>
</template>

<style scoped>
.popupAgentOrderPickupNotification {
    padding: 40rpx 32rpx max(env(safe-area-inset-bottom), 20rpx);
    border-radius: 32rpx 32rpx 0 0;
    box-sizing: border-box;
    background: linear-gradient(180deg, #E5F6FF 0%, #FFF 34.27%);
}
.close {
    position: absolute;
    top: 20rpx;
    right: 20rpx;
    width: 40rpx;
    height: 40rpx;
    flex-shrink: 0;
    background: url("./close.svg") no-repeat center / contain;
}
.title {
    text-align: center;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    margin-bottom: 32rpx;
    box-sizing: border-box;
}
.agentItem {
    display: flex;
    align-items: center;
    column-gap: 20rpx;
    padding: 20rpx 0;
    margin-bottom: 12rpx;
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
    background: url("./authentication.svg") no-repeat center / contain;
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
    column-gap: 16rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 48rpx;
    font-size: 32rpx;
    font-weight: bold;
}

.completedRealNameAuthentication,
.professionalCertification {
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
    display: flex;
    align-items: center;
    column-gap: 4rpx;
}

.completedRealNameAuthentication::before,
.professionalCertification::before {
    content: '';
    width: 28rpx;
    height: 28rpx;
    flex-shrink: 0;
}

.completedRealNameAuthentication::before {
    background: url("./realName.svg") no-repeat center / contain;
}

.professionalCertification::before {
    background: url("./career.svg") no-repeat center / contain;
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
.categoryTagsAndCustomerNumber {
    display: flex;
    align-items: center;
    justify-content: space-between;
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
.customerNumber {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    margin-bottom: 8rpx;
}
.greetingMessage {
    position: relative;
    border-radius: 12rpx;
    background: #F6F7FA;
    font-size: 28rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 44rpx;
    padding: 24rpx;
    box-sizing: border-box;
    margin: 0 auto 56rpx auto;
}
.greetingMessage:before {
    content: '';
    position: absolute;
    top: -12rpx;
    left: 40rpx;
    width: 25rpx;
    height: 25rpx;
    background-color: #F6F7FA;
    transform: rotate(45deg);
    border-top-left-radius: 4rpx;
    border-bottom-right-radius: 4rpx;
}

.business.business :deep(button) {
    width: 128rpx;
    height: 52rpx;
    border-radius: 99rpx;
    background: rgba(6, 198, 214, 0.15);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #06C6D6;
    font-size: 24rpx;
    line-height: 36rpx;
}
</style>
