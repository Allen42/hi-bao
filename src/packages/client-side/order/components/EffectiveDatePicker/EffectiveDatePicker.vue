<script setup lang="ts">
import {computed, ref} from 'vue'
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import DatePickerKernel from '@/components/ClientSide/DatePickerKernel/DatePickerKernel.vue'
import type {DatePickerValue} from '@uni-helper/uni-app-types'
import dayjs from "dayjs";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
defineProps<{
    end?: DatePickerValue | '终身'
}>()
const modelValue = defineModel<DatePickerValue>()
const effectiveDate = ref(modelValue.value || dayjs().format('YYYY-MM-DD'))
const isEmpty = computed(() => !modelValue.value)
const slideUp = ref<InstanceType<typeof SlideUp>>()
const confirm = () => {
    modelValue.value = effectiveDate.value
    slideUp.value?.hide()
}
</script>

<template>
    <view :class="['effectiveDatePicker', {empty: isEmpty}]" @click="slideUp?.show()">
        <view class="label">生效日期</view>
        <view class="value">{{isEmpty ? '选择生效日期' : modelValue}}</view>
    </view>
    <SlideUp ref="slideUp">
        <PopupPanel title="选择生效日期" @close="slideUp?.hide()">
            <view class="main">
                <DatePickerKernel :end="end === '终身' ? '' : end" v-model="effectiveDate"/>
            </view>
            <view class="footer">
                <StyledButton class="cancel" size="large" type="text" block @click="slideUp?.hide()">取消</StyledButton>
                <StyledButton class="confirm" size="large" type="text" block @click="confirm">确定</StyledButton>
            </view>
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>
.effectiveDatePicker {
    position: relative;
    display: flex;
    height: 108rpx;
    padding: 0 24rpx;
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    column-gap: 16rpx;
}
.effectiveDatePicker.empty .value {
    color: rgba(6, 26, 37, 0.20);
}
.effectiveDatePicker::after {
    content: '';
    position: absolute;
    left: 24rpx;
    right: 24rpx;
    bottom: 0;
    z-index: 1;
    height: 1rpx;
    background: rgba(6, 26, 37, 0.10);
}
.label {
    display: flex;
    align-items: center;
}
.value {
    flex: 1;
    overflow: hidden;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    column-gap: 8rpx;
}
.value::after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./arrow.svg") center / contain no-repeat;
}
.main {
    padding: 0 40rpx;
    margin: 24rpx 0;
    width: 100%;
    height: 385rpx;
    box-sizing: border-box;
}
.footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 108rpx;
    padding: 0 40rpx 20rpx 40rpx;
    box-sizing: border-box;
}
.footer:before {
    content: '';
    order: 0;
    width: 1rpx;
    height: 40rpx;
    background: rgba(6, 28, 37, 0.08);
    box-sizing: border-box;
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
