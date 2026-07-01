<script setup lang="ts">

</script>

<template>
    <view class="endLine">
        <slot>我也是有底线的</slot>
    </view>
</template>

<style scoped>
.endLine {
    padding: 12rpx 0 24rpx;
    width: 686rpx;
    margin: 0 auto;
    color: rgba(6, 26, 37, 0.20);
    font-size: 20rpx;
    line-height: 40rpx;
    letter-spacing: 5rpx;
    text-align: center;
}

.endLine::before,
.endLine::after {
    content: '---';
    margin: 0 .5em;
}
</style>