<script setup lang="ts">
import {onMounted, reactive} from 'vue'
import {fetchMembershipCardInfo} from "@/services/agent";

const membershipCardInfo = reactive<Awaited<ReturnType<typeof fetchMembershipCardInfo>>>({
    isAdvancedMember: false,
    isSuperMember: false,
    memberExpiryDate: '',
    tipText: '',
    membershipLevel: ''
})

onMounted(async () => {
    Object.assign(membershipCardInfo, await fetchMembershipCardInfo())
})
</script>

<template>
    <view :class="['membershipCard',{
        advancedMember: membershipCardInfo.isAdvancedMember,
        superMember: membershipCardInfo.isSuperMember
    }]">
        <view class="main">
            <view class="header">
                <view class="title">{{membershipCardInfo.membershipLevel}}</view>
                <view class="tipText">{{membershipCardInfo.tipText}}</view>
            </view>
            <view class="memberExpiryDate">会员到期日：{{membershipCardInfo.memberExpiryDate}}</view>
        </view>
        <view class="footer">
            <navigator class="toUpgrade" url="/packages/agent-side/account/membership-activation/index">
                {{membershipCardInfo.isSuperMember ? '去续费' : '去升级'}}
            </navigator>
        </view>
    </view>
</template>

<style scoped>
.membershipCard {
    margin: 45rpx 24rpx;
    height: 310rpx;
    background: url("basicMemberBackground.png") no-repeat center / 100%;
    border-radius: 20rpx;
    overflow: visible;
    position: relative;
    display: flex;
    justify-content: space-between;
}

.membershipCard.advancedMember {
    background-image: url("./advancedMemberBackground.png");
}

.membershipCard.superMember {
    background-image: url("./superMemberBackground.png");
}

.membershipCard::before {
    content: '';
    display: inline-block;
    width: 392rpx;
    height: 26rpx;
    background: url("basicMemberFlash.png") no-repeat center / contain;
    position: absolute;
    top: 0;
    left: 76rpx;
    transform: translateY(-50%);
}

.membershipCard.advancedMember::before {
    background-image: url("./advancedMemberFlash.png");
}

.membershipCard.superMember::before {
    background-image: url("./superMemberFlash.png");
}

.main {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

.title {
    margin: 52rpx 0 0 32rpx;
    display: flex;
    align-items: center;
    column-gap: 10rpx;
    font-size: 42rpx;
    font-weight: bold;
    background: linear-gradient(93deg, #305FA4 1.48%, #1F457E 102.89%);
    background-clip: text;
    -webkit-text-fill-color: transparent;
}

.membershipCard.advancedMember .title {
    background: linear-gradient(93deg, rgba(216, 127, 48, 1) 1.48%, rgba(136, 86, 42, 1) 102.89%);
    background-clip: text;
    color: #F87706;
}

.membershipCard.superMember .title {
    background: linear-gradient(90deg, #F6D9BB 0%, #EFC297 64.26%, #F6D9BB 99%);
    background-clip: text;
}

.title::before {
    content: '';
    display: inline-block;
    width: 47rpx;
    height: 34rpx;
    background: url("./basicMemberIcon.svg") no-repeat center / contain;
}

.membershipCard.advancedMember .title::before {
    background-image: url("./advancedMemberIcon.svg");
}

.membershipCard.superMember .title::before {
    background-image: url("./superMemberIcon.svg");
}

.tipText {
    color: #2A5088;
    font-size: 24rpx;
    line-height: 36rpx;
    margin-left: 44rpx;
}

.membershipCard.advancedMember .tipText {
    color: #88562A;
}

.membershipCard.superMember .tipText {
    color: #F5D7B7;
}

.header {
    display: flex;
    flex-direction: column;
    row-gap: 10rpx;
}

.memberExpiryDate {
    color: rgba(42, 80, 136, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
    margin: 0 0 34rpx 46rpx;
}

.membershipCard.advancedMember .memberExpiryDate {
    color: rgba(136, 86, 42, 0.80);
}

.membershipCard.superMember .memberExpiryDate {
    color: rgba(245, 215, 183, 0.80);
}

.footer {
    display: flex;
    align-items: flex-end;
    padding: 0 10rpx 5rpx 0;
}

.toUpgrade {
    width: 148rpx;
    height: 68rpx;
    padding: 10rpx 20rpx;
    box-sizing: border-box;
    border-radius: 20rpx;
    border: 2rpx solid #FFF;
    background: linear-gradient(103deg, #EFF5F9 2.98%, #CBE4F7 49.63%, #EFF5F9 96.28%), linear-gradient(103deg, #EEF5FE 2.98%, #C2D7FF 49.63%, #EEF5FE 96.28%), linear-gradient(103deg, #FEFAEE 2.98%, #FFE9C2 49.63%, #FEFAEE 96.28%);
    color: #2A5088;
    font-size: 24rpx;
    line-height: 36rpx;
    display: flex;
    align-items: center;
    column-gap: 4rpx;
}

.membershipCard.advancedMember .toUpgrade {
    background: linear-gradient(90deg, #F6D9BB 0%, #EFC297 64.26%, #F6D9BB 99%), linear-gradient(90deg, #FFE1AB 0%, #F6CE83 64.26%, #F9DEAC 99%), linear-gradient(103deg, #FFF 2.98%, #C7C7C7 49.63%, #FFF 96.28%), linear-gradient(103deg, #EEEEFE 2.98%, #C7C2FF 49.63%, #EEEEFE 96.28%), linear-gradient(103deg, #EEF5FE 2.98%, #C2D7FF 49.63%, #EEF5FE 96.28%), linear-gradient(103deg, #FEFAEE 2.98%, #FFE9C2 49.63%, #FEFAEE 96.28%);
    color: rgba(6, 20, 37, 0.80);
}

.membershipCard.superMember .toUpgrade {
    background: linear-gradient(103deg, #FEFAEE 2.98%, #FFE9C2 49.63%, #FEFAEE 96.28%);
    color: #88562A;
}

.toUpgrade::after {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: url("basicMemberArrow.svg") no-repeat center / contain;
}

.membershipCard.advancedMember .toUpgrade::after {
    background-image: url("./advancedMemberArrow.svg");
}

.membershipCard.superMember .toUpgrade::after {
    background-image: url("./superMemberArrow.svg");
}
</style>
