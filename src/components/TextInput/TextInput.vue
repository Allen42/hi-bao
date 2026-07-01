<script setup lang="ts">
import type {InputType} from '@uni-helper/uni-app-types'

const modelValue = defineModel<string>()
withDefaults(defineProps<{
    label: string
    required?: boolean
    placeholder?: string
    disabled?: boolean
    maxlength?: number
    suffix?: string
    type?: InputType
}>(), {
    maxlength: -1
})
const id = `textInput_${Date.now()}_${Math.floor(Math.random() * 89999 + 10000)}`
</script>

<template>
    <view :class="['textInput', {required}]">
        <label class="label" :for="id">{{label}}</label>
        <input
            class="value" :id="id" placeholder-class="placeholder" :type="type" :placeholder="placeholder"
            :disabled="disabled" :maxlength="maxlength" v-model="modelValue" :adjust-position="true">
        <view class="suffix" :hidden="!suffix">{{suffix}}</view>
    </view>
</template>

<style scoped>
.textInput {
    display: flex;
    column-gap: 24rpx;
    height: 108rpx;
    padding: 0 24rpx;
    font-size: 32rpx;
}

.label,
.value {
    color: rgba(6, 20, 37, 0.80);
}

.label {
    display: flex;
    align-items: center;
}

.textInput.required .label::before {
    content: '*';
    color: #CC4242;
}

.value {
    flex: 1;
    height: 100%;
    text-align: right;
}

.value[disabled],
.value:deep(.placeholder) {
    color: rgba(6, 26, 37, 0.20);
}

.suffix {
    display: flex;
    align-items: center;
}

.suffix[hidden] {
    display: none;
}
</style>
