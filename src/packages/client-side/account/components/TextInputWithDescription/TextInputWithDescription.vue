<script setup lang="ts">
import {computed, } from 'vue'
import type {InputType} from '@uni-helper/uni-app-types'

withDefaults(defineProps<{
    label: string
    placeholder?: string
    maxlength?: number
    suffix?: string
    description: string
    type?: InputType
}>(), {
    maxlength: -1
})
const modelValue = defineModel<string>()
const isEmpty = computed(() => !modelValue.value)
const id = `textInputWithDescription_${Date.now()}_${Math.floor(Math.random() * 89999 + 10000)}`

</script>

<template>
    <view :class="['textInputWithDescription', {empty: isEmpty}]">
        <label class="label" :for="id">
            <text class="labelText">{{ label }}</text>
            <text class="description" v-if="description">{{ description }}</text>
        </label>
        <input
            class="value" :id="id" placeholder-class="placeholder" :type="type" cursor-spacing="40rpx"
            :placeholder="placeholder" :maxlength="maxlength" v-model="modelValue">
        <view class="suffix" :hidden="!suffix">{{suffix}}</view>
    </view>
</template>

<style scoped>
.textInputWithDescription {
    position: relative;
    display: flex;
    align-items: center;
    padding: 30rpx 24rpx;
    color: rgba(6, 20, 37, 0.80);
    column-gap: 16rpx;
}
.label {
    display: flex;
    flex-direction: column;
    justify-content: center;
    row-gap: 8rpx;
}
.labelText {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}
.description {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
.value {
    flex: 1;
    height: 100%;
    font-size: 32rpx;
    line-height: 48rpx;
    text-align: right;
    color: rgba(6, 20, 37, 0.80);
}
.value:deep(.placeholder) {
    color: rgba(6, 26, 37, 0.20);
}
</style>
