<script setup lang="ts">
import {computed, ref, toValue, type UnwrapRef} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";

defineProps<{
    title: string
}>()

const slideUp = ref<InstanceType<typeof SlideUp>>()
const timeRange = ref<[string, string]>(['', ''])
const activeTabIndex = ref<0 | 1>(0)
const value = computed({
    get: () => timeRange.value[activeTabIndex.value].split(':').map(Number),
    set: (value) => timeRange.value[activeTabIndex.value] = value.map(String).map(item => item.padStart(2, '0')).join(':')
})

const show = async (range: UnwrapRef<typeof timeRange> = ['', '']) => {
    activeTabIndex.value = 0
    timeRange.value = range
    const confirm = await slideUp.value?.show()
    if (confirm) return toValue(timeRange)
}

defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp">
        <view class="popupCustomizeOnlineTime">
            <view class="header">
                <view class="title">{{title}}</view>
            </view>
            <view class="main">
                <view class="tabs">
                    <button :class="['tab', {active: activeTabIndex === 0}]" @click="activeTabIndex = 0">开始时间</button>
                    <button :class="['tab', {active: activeTabIndex === 1}]" @click="activeTabIndex = 1">结束时间</button>
                </view>
                <picker-view class="picker" indicator-class="pickerValue" immediate-change :value="value" @change="value = $event.detail.value">
                    <picker-view-column class="hours">
                        <view class="hour" v-for="hour in 24" :key="hour">{{String(hour - 1).padStart(2, '0')}}</view>
                    </picker-view-column>
                    <picker-view-column class="minutes">
                        <view class="minute" v-for="minute in 60" :key="minute">{{String(minute - 1).padStart(2, '0')}}</view>
                    </picker-view-column>
                </picker-view>
            </view>
            <view class="footer">
                <StyledButton class="cancel" size="large" type="text" block @click="slideUp?.hide()">取消</StyledButton>
                <StyledButton class="confirm" size="large" type="text" block @click="slideUp?.hide(true)">确定</StyledButton>
            </view>
        </view>
    </SlideUp>
</template>

<style scoped>
.popupCustomizeOnlineTime {
    height: 764rpx;
    box-sizing: border-box;
    padding-bottom: 20rpx;
    background: white;
    border-radius: 32rpx 32rpx 0 0;
    display: flex;
    flex-direction: column;
}

.header {
    height: 108rpx;
    display: flex;
    column-gap: 32rpx;
    align-items: center;
}

.header::before {
    content: '';
    display: inline-block;
    width: 10rpx;
    height: 38rpx;
    background: #06C6D6;
    border-radius: 0 8rpx 8rpx 0;
}

.title {
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
}

.main {
    flex: 1;
    padding: 24rpx 40rpx;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
}

.tabs {
    background: rgba(157, 185, 201, 0.15);
    border-radius: 12rpx;
    margin: 0 auto;
    display: flex;
}

.tab {
    height: 64rpx;
    padding: 0 32rpx;
    display: flex;
    align-items: center;
    font-size: 28rpx;
    line-height: 44rpx;
    color: rgba(6, 20, 37, 0.80);
    border-radius: 12rpx;
}

.tab.active {
    color: #06C6D6;
    background: #CDF4F7;
}

.picker {
    flex: 1;
    overflow: hidden;
    text-align: center;
    position: relative;
}

.picker::before {
    content: '';
    display: block;
    width: 100%;
    height: 84rpx;
    border-radius: 12rpx;
    background: rgba(157, 185, 201, 0.15);
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 1;
}

.popupCustomizeOnlineTime :deep(.pickerValue) {
    visibility: hidden;
    height: 84rpx;
}

.popupCustomizeOnlineTime :deep(.pickerValue)::before,
.popupCustomizeOnlineTime :deep(.pickerValue)::after {
    display: none;
}

.hour, .minute {
    color: rgba(6, 20, 37, 0.80);
    font-size: 36rpx;
    font-weight: bold;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    line-height: 84rpx;
}

.footer {
    display: flex;
    padding: 0 40rpx;
}

.footer::before {
    content: '';
    display: block;
    width: 3rpx;
    height: 40rpx;
    background: rgba(6, 28, 37, 0.08);
    border-radius: 3rpx;
    align-self: center;
}

.cancel,
.confirm {
    flex: 1;
}

.cancel {
    order: -1;
}

.cancel.cancel :deep(button) {
    font-weight: normal;
}

.confirm.confirm :deep(button) {
    color: #06C6D6;
}
</style>