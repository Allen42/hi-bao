<script setup lang="ts">
defineProps<{
    title: string
    isCloseIconHide?: boolean
}>()

defineEmits<{
    close: []
}>()
</script>

<template>
    <view class="popupPanel">
        <view class="header">
            <view class="title">{{ title }}</view>
            <slot name="aside">
                <view class="close" v-if="!isCloseIconHide" @click="$emit('close')" />
            </slot>
        </view>
        <slot />
    </view>
</template>

<style scoped>
.popupPanel {
    display: flex;
    flex-direction: column;
    padding-bottom: env(safe-area-inset-bottom);
    background-color: #fff;
    border-radius: 32rpx 32rpx 0 0;
}
.header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 108rpx;
    padding-right: 24rpx;
    box-sizing: border-box;
}
.title {
    display: flex;
    align-items: center;
    column-gap: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
}
.title::before {
    content: '';
    display: inline-block;
    width: 10rpx;
    height: 38rpx;
    background-color: #06C6D6;
    border-radius: 0 8rpx 8rpx 0;
}
.close {
    width: 48rpx;
    height: 48rpx;
    background: url("./close.svg") no-repeat center / contain;
}
</style>
