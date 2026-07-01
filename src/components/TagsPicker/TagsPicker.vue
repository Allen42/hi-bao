<script setup lang="ts">
const modelValue = defineModel<string | string[]>()
const props = defineProps<{
    label: string
    options: string[]
    required?: boolean
    disabled?: boolean
    cancelable?: boolean
}>()

const isChecked = (option: string) => {
    if (Array.isArray(modelValue.value)) return modelValue.value.includes(option)
    return modelValue.value === option
}

const toggle = (option: string) => {
    if (Array.isArray(modelValue.value)) {
        if (isChecked(option)) modelValue.value = modelValue.value?.filter(item => item !== option)
        else modelValue.value = modelValue.value?.concat(option)
    } else {
        modelValue.value = isChecked(option) && props.cancelable ? '' : option
    }
}
</script>

<template>
    <view :class="['tagsPicker', {required, disabled}]">
        <label class="label">{{label}}</label>
        <view class="options">
            <view :class="['option', {checked: isChecked(option)}]" v-for="(option, index) in options" :key="index" @click="toggle(option)">{{option}}</view>
        </view>
    </view>
</template>

<style scoped>
.tagsPicker {
    display: flex;
    column-gap: 24rpx;
    min-height: 102rpx;
    padding: 30rpx 24rpx;
    font-size: 32rpx;
    box-sizing: border-box;
}

.label {
    color: rgba(6, 20, 37, 0.80);
    line-height: 44rpx;
}

.tagsPicker.required .label::before {
    content: '*';
    color: #CC4242;
}

.options {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 16rpx;
    flex: 1;
}

.option {
    min-width: 96rpx;
    height: 44rpx;
    box-sizing: border-box;
    text-align: center;
    border-radius: 8rpx;
    background: rgba(157, 185, 201, 0.15);
    padding: 0 24rpx;
    font-size: 24rpx;
    line-height: 44rpx;
    color: rgba(6, 24, 37, 0.40);
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.tagsPicker.disabled .option {
    opacity: .5;
    pointer-events: none;
}

.option.checked {
    background: rgba(6, 198, 214, 0.15);
    color: #06C6D6;
}
</style>