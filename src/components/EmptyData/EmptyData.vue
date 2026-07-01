<script setup lang="ts">
withDefaults(defineProps<{
    backgroundType: 'grey' | 'white'
    size: 'large' | 'small'
    description?: string
}>(), {
    backgroundType: 'white',
    size: 'large',
    description: '暂无内容'
})
defineOptions({options: {virtualHost: true}})

</script>

<template>
    <view :class="['emptyData', size, backgroundType]">
        <view class="emptyImage" />
        <view class="description">{{description}}</view>
    </view>
</template>

<style scoped>
.emptyData {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
}
.emptyData.grey .emptyImage {
    background: url("./emptyInGrey.svg") no-repeat center / contain;
}
.emptyData.white .emptyImage {
    background: url("./emptyInWhite.svg") no-repeat center / contain;
}
.emptyData.large .emptyImage {
    width: 295rpx;
    height: 200rpx;
}
.emptyData.small .emptyImage {
    width: 222rpx;
    height: 150rpx;
}
.description{
    margin-top: 20rpx;
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}
</style>
