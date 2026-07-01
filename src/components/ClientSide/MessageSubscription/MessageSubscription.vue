<script setup lang="ts">

</script>

<template>
    <navigator class="messageSubscription" url="/packages/client-side/account/message-subscription/index">
        <view class="tips">订阅</view>
    </navigator>
</template>

<style scoped>
.messageSubscription {
    position: fixed;
    right: 0;
    bottom: 200rpx;
    width: 130rpx;
    height: 50rpx;
    font-size: 24rpx;
    background-color: white;
    box-shadow: 0 0 4rpx rgba(0, 0, 0, 0.75);
    border-radius: 100rpx 0 0 100rpx;
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    z-index: 3;
}
.tips {
    display: flex;
    align-items: center;
    column-gap: 10rpx;
}
.tips::before {
    content: '';
    display: inline-block;
    background: url("./subscription.svg") no-repeat center / contain;
    width: 25rpx;
    height: 25rpx;
}
</style>