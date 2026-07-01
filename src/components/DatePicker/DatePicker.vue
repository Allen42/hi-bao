<script setup lang="ts">
import {computed} from "vue";
import type {DatePickerFields, DatePickerValue, DatePickerOnCancelEvent} from '@uni-helper/uni-app-types'

const modelValue = defineModel<DatePickerValue>()

withDefaults(defineProps<{
    label: string
    start?: DatePickerValue
    end?: DatePickerValue
    required?: boolean
    disabled?: boolean
    fields?: DatePickerFields
    placeholder?: string
}>(), {
    placeholder: '请选择'
})
defineEmits<{
    'cancel': [event: DatePickerOnCancelEvent]
}>()
const isEmpty = computed(() => !modelValue.value)
</script>

<template>
    <picker :class="['datePicker', {empty: isEmpty, required}]" mode="date" :value="modelValue" :start="start" :end="end" :fields="fields" :disabled="disabled" @change="modelValue = $event.detail.value" @cancel="$emit('cancel', $event)">
        <view class="fieldset">
            <view class="label">{{label}}</view>
            <view class="value">{{isEmpty ? placeholder : modelValue}}</view>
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

.datePicker.required .label::before {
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

.datePicker.empty .value {
    color: rgba(6, 26, 37, 0.20);
}
</style>
