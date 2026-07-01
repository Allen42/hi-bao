<script setup lang="ts">
defineProps<{
    title: string
    cover: string
    link: string
    description?: string
    width?: number
    height?: number
}>()
</script>

<template>
    <navigator :url="link">
        <view class="chatShareLink" :style="{width:`${width ? (width + 48) : 480}rpx`, height:`${height ? (height + 48) : 184}rpx`}">
            <view class="cover" :style="{backgroundImage: `url('${cover}')`, width:`${width ? width : 136}rpx`, height:`${height ? height : 136}rpx`}" />
            <view class="content" v-if="title">
                <view class="title">{{title}}</view>
                <view class="description" v-if="description">{{description}}</view>
            </view>
        </view>
    </navigator>
</template>

<style scoped>
.chatShareLink {
    width: 480rpx;
    height: 184rpx;
    border-radius: 12rpx;
    border: 2rpx solid white;
    background: linear-gradient(147deg, rgba(255, 255, 255, 0.77) 29.62%, rgba(255, 255, 255, 0.00) 107.49%);
    display: flex;
    column-gap: 16rpx;
    padding: 24rpx;
    box-sizing: border-box;
}

.cover {
    width: 136rpx;
    height: 136rpx;
    border-radius: 20rpx;
    background: #f1f5f7 no-repeat top center / cover;
}

.content {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
}

.title {
    font-size: 28rpx;
    line-height: 44rpx;
    color: rgba(6, 20, 37, 0.80);
}

.description {
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
}
</style>
