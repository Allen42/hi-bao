<script setup lang="ts">
import {computed} from "vue";
import type {
    SelectorPickerRange, SelectorPickerSelectorType,
    SelectorPickerValue, SelectorPickerOnCancelEvent
} from '@uni-helper/uni-app-types'

const modelValue = defineModel<SelectorPickerValue>({default: -1})
withDefaults(defineProps<{
    label: string
    range: SelectorPickerRange
    selectorType?: SelectorPickerSelectorType
    required?: boolean
    disabled?: boolean
    formatter?: (value: any) => string
    rangeKey?: string
    placeholder?: string
}>(), {
    formatter: (value: any) => value,
    placeholder: '请选择'
})
defineEmits<{
    'cancel': [event: SelectorPickerOnCancelEvent]
}>()
const isEmpty = computed(() => modelValue.value < 0)
</script>

<template>
    <picker :class="['normalPicker', {empty: isEmpty, required}]" mode="selector" :range="range" :rangeKey="rangeKey" :value="modelValue" :disabled="disabled" @change="modelValue = $event.detail.value" @cancel="$emit('cancel', $event)">
        <view class="fieldset">
            <view class="label">{{label}}</view>
            <view class="value">{{isEmpty ? placeholder : formatter(range[modelValue])}}</view>
        </view>
    </picker>
</template>

<style scoped>
.fieldset {
    height: 108rpx;
    display: flex;
    position: relative;
    padding: 0 24rpx;
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    column-gap: 16rpx;
}

.label {
    display: flex;
    align-items: center;
}

.normalPicker.required .label::before {
    content: '*';
    color: #CC4242;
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

.normalPicker.empty .value {
    color: rgba(6, 26, 37, 0.20);
}
</style>
