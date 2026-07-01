<script setup lang="ts">
import { provide, toRef, watch } from "vue"; // 添加 watch 导入
import { providerKey } from "@/components/StyledRadio/keys";

const props = defineProps<{
    disabled?: boolean
    block?: boolean
    multiple?: boolean
}>()

const modelValue = defineModel<string | string[]>()

watch(() => props.multiple, (isMultiple) => {
    if (!isMultiple && Array.isArray(modelValue.value)) {
        modelValue.value = modelValue.value[0] || ''
    } else if (isMultiple && !Array.isArray(modelValue.value)) {
        modelValue.value = modelValue.value ? [modelValue.value] : []
    }
}, { immediate: true })

const disabled = toRef(props, 'disabled')

const isChecked = (value: unknown): boolean => {
    const stringValue = String(value)
    if (props.multiple) {
        return Array.isArray(modelValue.value) && modelValue.value.includes(stringValue)
    } else {
        return String(modelValue.value) === stringValue
    }
}

const toggle = (value: unknown): void => {
    if (props.disabled) return
    const stringValue = String(value)

    if (props.multiple) {
        const currentValues = Array.isArray(modelValue.value) ? [...modelValue.value] : []
        const index = currentValues.indexOf(stringValue)
        if (index > -1) {
            currentValues.splice(index, 1)
        } else {
            currentValues.push(stringValue)
        }
        modelValue.value = currentValues
    } else {
        modelValue.value = stringValue
    }
}

provide(providerKey, {
    toggle,
    isChecked,
    disabled,
})
</script>

<template>
    <view :class="['styledRadioGroup', { block }]">
        <view class="wrapper">
            <slot />
        </view>
    </view>
</template>

<style scoped>
.styledRadioGroup {
    display: inline-block;
}

.styledRadioGroup.block {
    display: block;
}

.wrapper {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 24rpx;
}
</style>