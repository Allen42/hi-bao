<script setup lang="ts">

</script>

<template>
    <view class="monthlyMembershipServiceIntroduction">
        <view class="title">
            <text class="memberRightsCount">6</text>大会员特权
        </view>
        <view class="memberRights">
            <view class="memberRight">1、LBS抢单加速特权</view>
            <view class="memberRight">2、明星代理人展示特权</view>
            <view class="memberRight">3、附近代理人优先推荐特权</view>
            <view class="memberRight">4、用户需求发布页代理人优先推荐特权</view>
            <view class="memberRight">5、开放创建保险计划书功能</view>
            <view class="memberRight">6、1V1专家定制优先定制特权</view>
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
    color: rgba(6, 20, 37, 0.80);
    font-weight: bold;
    column-gap: 16rpx;
}

.memberRightsCount {
    font-size: 40rpx;
    margin-right: -8rpx;
}

.title::before,
.title::after {
    content: '';
    display: inline-block;
    width: 88rpx;
    height: 3rpx;
}

.title::before {
    background: linear-gradient(90deg, rgba(6, 20, 37, 0.00) 0%,  rgba(6, 20, 37, 0.80) 100%);
}

.title::after {
    background: linear-gradient(90deg, rgba(6, 20, 37, 0.80) 0%, rgba(6, 20, 37, 0.00) 100%);
}

.memberRights {
    display: flex;
    flex-direction: column;
    row-gap: 32rpx;
}

.memberRight {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.memberRight::after {
    content: '';
    display: inline-block;
    width: 48rpx;
    height: 48rpx;
    background: url("./icon.svg") no-repeat center / contain;
}
</style>