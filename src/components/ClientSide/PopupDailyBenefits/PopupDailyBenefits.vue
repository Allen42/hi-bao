<script setup lang="ts">
import qs from "qs";
import {ref, reactive, onMounted} from "vue";
import PopupContainer from "@/components/PopupContainer/PopupContainer.vue"
import {fetchDailyBenefits, fetchPickUpDailyBenefits} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError} from "@/services/common";

const popupContainer = ref<InstanceType<typeof PopupContainer>>()
const isBenefitPacketOpen = ref(false)
const benefitPacket = reactive<Partial<Awaited<ReturnType<typeof fetchDailyBenefits>>>>({})

const pickUp = wrapWithErrorMessage(async () => {
    await fetchPickUpDailyBenefits()
    if(!benefitPacket.agentUserId) throw new APIError('找不到该代理人ID')
    await uni.navigateTo({url: `/packages/client-side/session/conversation-window/index?${qs.stringify({userId: benefitPacket.agentUserId})}`})
    popupContainer.value?.hide()
})

onMounted(wrapWithErrorMessage(async () => {
    Object.assign(benefitPacket, await fetchDailyBenefits())
    isBenefitPacketOpen.value = benefitPacket.isReceived!
}))
const show = async () => {
    await uni.hideTabBar()
    await popupContainer.value?.show()
    await uni.showTabBar()
}
defineExpose({show})
</script>

<template>
    <PopupContainer ref="popupContainer" class="popupContainer">
        <view class="wrapped" v-if="!isBenefitPacketOpen">
            <text class="title">每日福利</text>
            <view class="header">
                <view class="subhead">领取你的每日福利</view>
            </view>
            <view class="content">
                <image class="benefitPacket" src="./benefitPacket.png" mode="widthFix"  />
            </view>
            <button class="openBenefitsButton" @click="isBenefitPacketOpen = true">拆开红包</button>
        </view>
        <view class="unwrapped" v-if="isBenefitPacketOpen">
            <view class="innerContent">
                <view class="primaryInfo">
                    <view class="congratulation">恭喜你</view>
                    <view class="giftNotice">获得免费保险福利</view>
                    <view class="insuranceNameArea">
                        <view class="insuranceName">{{ benefitPacket.insuranceName }}</view>
                    </view>
                </view>
                <view class="insuranceAttribute">
                    <text class="insuranceAttributeItem" v-for="(item, index) in benefitPacket.insuranceAttribute" :key="index">
                        {{ item }}
                    </text>
                </view>
            </view>
            <view class="outerWrapper">
                <view class="agentInfo">
                    <text class="agentName">{{ benefitPacket.agentName }}</text>
                    <view class="agentLevel">专家代理人</view>
                </view>
                <text class="instructions">为你提供免费领取服务</text>
                <button class="pickUp" @click="pickUp">免费领取</button>
            </view>
        </view>
        <button class="hide" @click="popupContainer?.hide()" />
    </PopupContainer>
</template>

<style scoped>
.popupContainer{
    position: absolute;
}
.wrapped {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 550rpx;
    height: 600rpx;
    flex-shrink: 0;
    border-radius: 60rpx;
    background: linear-gradient(180deg, #FFE9E5 0%, #FFF 100%);
    box-shadow: 0 0 10rpx 0 rgba(240, 198, 103, 0.80), 0 2rpx 6rpx 0 #FFF inset;
    padding: 55rpx 0 49rpx 0 ;
    box-sizing: border-box;
}
.title{
    position: absolute;
    top: -113rpx;
    left: 50%;
    transform: translateX(-50%);
    text-shadow: 0 0 60rpx rgba(240, 198, 103, 0.80);
    font-size: 64rpx;
    font-weight: bold;
    line-height: 80rpx;
    background: linear-gradient(90deg, #F5E0AF 0%, #FFF4DC 48.5%, #F5E0AF 100%);
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}
.title::before {
    position: absolute;
    top: 68%;
    left: 50%;
    transform: translate(-50%, -50%);
    content: '';
    display: inline-block;
    width: 524rpx;
    height: 100rpx;
    background: url("./fireworks.svg") no-repeat center / contain;
}
.header {
    text-align: center;
}
.subhead {
    display: flex;
    justify-content: center;
    align-items: center;
    color: rgba(6, 20, 37, 0.80);
    font-size: 40rpx;
    font-weight: bold;
    line-height: 80rpx;
}
.subhead:after{
    content: '';
    display: inline-block;
    width: 45rpx;
    height: 45rpx;
    background: url("./gift.png") no-repeat center / contain;
}
.content {
    display: flex;
    justify-content: center;
    align-items: center;
    flex: 1;
}
.benefitPacket{
    width: 173rpx;
    height: 226rpx;
}
.openBenefitsButton {
    display: flex;
    width: 412rpx;
    height: 104rpx;
    justify-content: center;
    align-items: center;
    border-radius: 99rpx;
    background: #E73D3B;
    box-shadow: 0 0 16rpx 0 rgba(255, 241, 241, 0.60) inset;
    color: #FFFFFF;
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    margin: 0 auto;
}
.hide {
    position: absolute;
    bottom: -119rpx;
    left: 50%;
    transform: translateX(-50%);
    content: '';
    display: block;
    width: 56rpx;
    height: 56rpx;
    background: url("./close.svg") no-repeat center / contain;
}

.unwrapped {
    height: 750rpx;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
}
.innerContent {
    position: absolute;
    top: -97rpx;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    width: 478rpx;
    height: 503rpx;
    padding: 100rpx 25rpx 25rpx 25rpx;
    background: url("./coreCard.png") no-repeat center / contain;
}
.primaryInfo {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
}
.congratulation {
    position: relative;
    color: #870404;
    font-size: 36rpx;
    line-height: 52rpx;
    margin-bottom: 40rpx;
}
.congratulation:before{
    content: '';
    position: absolute;
    top: 53%;
    left: 50%;
    z-index: -1;
    transform: translate(-50%, -50%);
    width: 224rpx;
    height: 59rpx;
    background: url("./congratulatoryDecoration.svg") no-repeat center / contain;
}
.giftNotice {
    display: flex;
    align-items: center;
    column-gap: 12rpx;
    color: #870404;
    font-size: 36rpx;
    line-height: 52rpx;
}
.giftNotice:after{
    content: '';
    display: inline-block;
    width: 52rpx;
    height: 17rpx;
    background: url("./rightDecoration.svg") no-repeat center / contain;
}
.giftNotice:before{
    content: '';
    display: inline-block;
    width: 52rpx;
    height: 14rpx;
    background: url("./leftDecoration.svg") no-repeat center / contain;
}
.insuranceNameArea{
    flex: 1;
    display: flex;
    align-items: center;
}
.insuranceName {
    display: -webkit-box;
    width: 336rpx;
    color: #FF340F;
    text-align: center;
    font-size: 48rpx;
    font-weight: bolder;
    line-height: 63rpx;
    word-break: break-all;
    text-overflow: ellipsis;
    -webkit-box-orient: vertical;
    line-clamp: 2;
    -webkit-line-clamp: 2;
    overflow: hidden;
    box-sizing: border-box;
}
.insuranceAttribute {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    width: 312rpx;
    min-height: 88rpx;
    gap: 16rpx 48rpx;
    padding-top: 38.5rpx;
    margin-bottom: 80rpx;
}
.insuranceAttribute:before{
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    content: '';
    display: block;
    width: 409rpx;
    height: 1rpx;
    background: url("./line.svg") center / contain;
}
.insuranceAttributeItem {
    color: rgba(135, 4, 4, 0.75);
    font-size: 24rpx;
    line-height: 36rpx;
}
.insuranceAttributeItem:before {
    content: '';
    display: inline-block;
    width: 22rpx;
    height: 22rpx;
    margin-right: 4rpx;
    background: url("./prefixIcon.svg") no-repeat center / contain;
}
.outerWrapper {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    width: 529rpx;
    height: 510rpx;
    background: url("./outerWrapper.png") no-repeat center / contain;
    box-shadow: 0 0 24rpx 0 rgba(240, 198, 103, 0.25);
    border-radius: 44rpx;
}
.agentInfo {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    margin-bottom: 7rpx;
}
.agentName {
    color: #FFFFFF;
    font-size: 28rpx;
    font-weight: bold;
    line-height: 44rpx;
}
.agentLevel {
    color: #FFFFFF;
    font-size: 20rpx;
    font-style: normal;
    line-height: 32rpx;
    padding: 0 12rpx;
    border-radius: 99rpx;
    border: 1rpx solid #FFFFFF;
}
.instructions {
    color: #FEE7C6;
    font-size: 24rpx;
    line-height: 36rpx;
}
.pickUp {
    display: flex;
    width: 412rpx;
    height: 104rpx;
    justify-content: center;
    align-items: center;
    border-radius: 99rpx;
    background: linear-gradient(180deg, #F5E0AF 0%, #FFF4DC 48.5%, #F5E0AF 100%);
    box-shadow: 0 0 16rpx 0 rgba(255, 241, 241, 0.60) inset;
    margin: 19rpx 0 25rpx 0;
    color: #BD2800;
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
}
</style>
