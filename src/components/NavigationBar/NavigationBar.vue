<script setup lang="ts">
withDefaults(defineProps<{
    disabled?: boolean
    hue: 'black' | 'white'
}>(), {
    hue: 'black'
})

const menuButton = uni.getMenuButtonBoundingClientRect()
const {statusBarHeight, screenWidth} = uni.getWindowInfo()
const gapBetweenStatusBarAndMenuButton = menuButton.top - (statusBarHeight || 0)
const horizontalPadding = screenWidth - menuButton.right

const navigateBack = async () => {
    if (getCurrentPages().length === 1) await uni.reLaunch({url: import.meta.env.VITE_APPLICATION_HOME_PAGE_PATH})
    else await uni.navigateBack()
}
</script>

<template>
    <view :class="['navigationBar', hue]" :style="{padding: `${statusBarHeight}px ${horizontalPadding}px ${horizontalPadding}px`}">
        <view class="aside" :style="{width: `${menuButton.width}px`}">
            <slot name="aside">
                <button class="navigateBack" :style="{padding: `0 ${horizontalPadding}px`, marginLeft: `${-horizontalPadding}px`}" :disabled="disabled" @click="navigateBack()" />
            </slot>
        </view>
        <view class="title">
            <slot />
        </view>
        <view class="menuButton" :style="{width: `${menuButton.width}px`, height: `${menuButton.height}px`, padding: `${gapBetweenStatusBarAndMenuButton}px 0`}" />
    </view>
</template>

<style scoped>
.navigationBar {
    display: flex;
}

.navigateBack {
    width: max-content;
    height: 100%;
    display: flex;
    align-items: center;
}

.navigateBack[disabled] {
    visibility: hidden;
}

.navigateBack::before {
    content: '';
    display: inline-block;
    width: 48rpx;
    height: 48rpx;
    background: center / contain no-repeat;
}

.navigationBar.black .navigateBack::before {
    background-image: url("./arrow_black.svg");
}

.navigationBar.white .navigateBack::before {
    background-image: url("./arrow_white.svg");
}

.title {
    flex: 1;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
}

.navigationBar.black .title {
    color: #061225;
}

.navigationBar.white .title {
    color: white;
}
</style>