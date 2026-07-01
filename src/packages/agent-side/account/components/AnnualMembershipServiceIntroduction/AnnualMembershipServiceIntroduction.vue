<script setup lang="ts">

</script>

<template>
    <view class="annualMembershipServiceIntroduction">
        <view class="title">
            <text class="memberRightsCount">6</text>大会员特权
        </view>
        <view class="priorityRecommendation">
            <view class="name">优先推荐</view>
            <view class="contents">
                <view class="content">附近代理人优先推荐特权</view>
                <view class="content">用户需求发布页代理人优先推荐特权</view>
                <view class="content">1V1专家定制优先推荐特权</view>
            </view>
        </view>
        <view class="memberRights">
            <view class="receiveOrderAcceleration">
                <text class="memberRightName">抢单加速</text>
                <text class="memberRightContent">LBS抢单加速特权</text>
            </view>
            <view class="createProposal">
                <text class="memberRightName">抢单加速</text>
                <text class="memberRightContent">LBS抢单加速特权</text>
            </view>
            <view class="displayPrivileges">
                <text class="memberRightName">抢单加速</text>
                <text class="memberRightContent">LBS抢单加速特权</text>
            </view>
        </view>
    </view>
</template>

<style scoped>
.title {
    width: 100%;
    font-size: 32rpx;
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 48rpx 0 24rpx;
    color: #B89149;
    font-weight: bold;
    column-gap: 16rpx;
}

.title::before,
.title::after {
    content: '';
    display: inline-block;
    width: 88rpx;
    height: 3rpx;
}

.memberRightsCount {
    font-size: 40rpx;
    margin-right: -8rpx;
}

.title::before {
    background: linear-gradient(90deg, rgba(184, 145, 73, 0.00) 0%, rgba(184, 145, 73, 0.80) 100%);
}

.title::after {
    background: linear-gradient(90deg, rgba(184, 145, 73, 0.80) 0%, rgba(184, 145, 73, 0.00) 100%);
}

.priorityRecommendation {
    padding: 28rpx 0 28rpx 24rpx;
    margin-bottom: 16rpx;
    background: linear-gradient(180deg, #FFFFFF 0%, #FFF4E8 100%);
    border-radius: 20rpx;
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
    position: relative;
    overflow: visible;
}

.priorityRecommendation::after {
    content: '';
    display: inline-block;
    width: 216rpx;
    height: 117%;
    position: absolute;
    bottom: 0;
    right: 18rpx;
    background: url("./agent.png") no-repeat center / contain;
}

.name {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    font-weight: bold;
}

.name::before {
    content: '';
    display: inline-block;
    width: 34rpx;
    height: 26rpx;
    background: url("./priorityRecommendation.svg") no-repeat center / contain;
}

.contents {
    display: flex;
    flex-direction: column;
    font-size: 24rpx;
    row-gap: 6rpx;
    color: rgba(6, 20, 37, 0.60);
    max-width: 65%;
}

.content {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.content::before {
    content: '';
    display: inline-block;
    width: 24rpx;
    height: 24rpx;
    background: url("./icon.svg") no-repeat center / contain;
}

.memberRights {
    display: flex;
    column-gap: 16rpx;
}

.receiveOrderAcceleration,
.createProposal,
.displayPrivileges {
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
    padding: 24rpx;
    background: #fff;
}

.receiveOrderAcceleration::before,
.createProposal::before,
.displayPrivileges::before {
    content: '';
    display: inline-block;
    width: 48rpx;
    height: 48rpx;
}

.receiveOrderAcceleration::before {
    background: url("./receiveOrderAcceleration.svg") no-repeat center / contain;
}

.createProposal::before {
    background: url("./createProposal.svg") no-repeat center / contain;
}

.displayPrivileges::before {
    background: url("./displayPrivileges.svg") no-repeat center / contain;
}

.memberRightName {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    font-weight: bold;
}

.memberRightContent {
    color: rgba(6, 20, 37, 0.60);
    font-size: 24rpx;
}
</style>