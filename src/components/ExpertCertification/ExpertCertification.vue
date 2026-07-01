<script setup lang="ts">

</script>

<template>
    <view class="expertCertification">
        <text class="tagline">专家认证</text>
        <text class="tagline">极速应答</text>
    </view>
</template>

<style scoped>
.expertCertification {
    width: 100%;
    display: flex;
    justify-content: center;
    padding: 12rpx 0 24rpx 0;
    column-gap: 12rpx;
}
.expertCertification:before {
    content: '';
    width: 28rpx;
    height: 28rpx;
    background: url("./footer.svg") no-repeat center / contain;
}
.tagline {
    color: rgba(6, 26, 37, 0.20);
    font-size: 20rpx;
    letter-spacing: 5rpx;
}
.tagline:first-child {
    order: -1;
}
</style>
