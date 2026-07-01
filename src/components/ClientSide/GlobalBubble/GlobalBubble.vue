<script setup lang="ts">
import { bubbleState, hideBubble } from "./key"

const bubble = bubbleState

const tabCount = 4
const targetIndex = 2
const bubbleLeft = `${(100 / tabCount) * targetIndex}%`

const arrowLeft = "75%"

const handleClick = () => {
   hideBubble()
}
</script>

<template>
    <view v-if="bubble.visible" class="bubble" :style="{ left: bubbleLeft }" @click="handleClick">
        <view class="bubble-text">{{ bubble.message }}</view>
        <view class="bubble-arrow" :style="{ left: arrowLeft }"></view>
    </view>
</template>

<style scoped>
.bubble {
    position: fixed;
    bottom: 20rpx;
    transform: translateX(-50%);
    z-index: 999;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
}

.bubble-text {
    padding: 16rpx 20rpx;
    border-radius: 12rpx;
    background: rgba(0,0,0,0.75);
    color: #fff;
    font-size: 24rpx;
    line-height: 36rpx;
    text-align: center;
    max-width: 440rpx;
}

.bubble-arrow {
    position: absolute;
    bottom: -12rpx;
    width: 0;
    height: 0;
    border-left: 12rpx solid transparent;
    border-right: 12rpx solid transparent;
    border-top: 12rpx solid rgba(0,0,0,0.75);
}
</style>
