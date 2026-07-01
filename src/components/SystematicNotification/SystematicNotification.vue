<script setup lang="ts">
defineEmits<{
    close: []
}>()
</script>

<template>
    <view class="systematicNotification">
        <view class="header">
            <view class="title">系统通知</view>
            <button class="close" @click="$emit('close')" />
        </view>
        <view class="main">
            <slot />
        </view>
    </view>
</template>

<style scoped>
.systematicNotification {
    display: flex;
    flex-direction: column;
    width: 686rpx;
    margin: 0 auto;
    border-radius: 20rpx;
    border: 2rpx solid white;
    background: linear-gradient(90deg, #F2F1FD 0%, #F5FCFD 50%, #F2F7FD 100%);
    padding: 24rpx;
    box-sizing: border-box;
    row-gap: 8rpx;
}

.header {
    display: flex;
    align-items: flex-start;
    column-gap: 12rpx;
}

.header::before {
    content: '';
    display: inline-block;
    width: 48rpx;
    height: 48rpx;
    background: url("./logo.svg") center / contain no-repeat;
}

.title {
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
}

.close {
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: -8rpx;
    margin-top: -8rpx;
    margin-left: auto;
}

.close::before {
    content: '';
    display: inline-block;
    width: 32rpx;
    height: 32rpx;
    background: url("./close.svg") center / contain no-repeat;
}

.main {
    font-size: 28rpx;
    line-height: 44rpx;
    color: rgba(6, 20, 37, 0.80);
}
</style>