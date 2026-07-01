<script setup lang="ts">
import type {InputProps} from '@uni-helper/uni-app-types'

const modelValue = defineModel<number>()
defineProps<{
    label: string
    required?: boolean
    placeholder?: string
    disabled?: boolean
}>()
const id = `amountInput_${Date.now()}_${Math.floor(Math.random() * 89999 + 10000)}`

const onInput: InputProps['onInput'] = (event) => {
    const value = event.detail.value.replace(/(\..*)\./, '$1')
    if (!value) {
        modelValue.value = undefined
        return ''
    }
    modelValue.value = Number(value)
    return value
}
</script>

<template>
    <view :class="['amountInput', {required}]">
        <label class="label" :for="id">{{label}}</label>
        <input
            class="value" :id="id" placeholder-class="placeholder" type="digit" :placeholder="placeholder"
            :disabled="disabled" :maxlength="-1" :value="modelValue" @input="onInput">
    </view>
</template>

<style scoped>
.amountInput {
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

.amountInput.required .label::before {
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
</style>