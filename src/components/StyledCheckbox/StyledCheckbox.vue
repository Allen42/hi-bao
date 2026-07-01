<script setup lang="ts">
import {computed, inject} from "vue";
import {providerKey} from "@/components/StyledCheckbox/keys";
import {providerKey as providerKeyOfStyledLabel} from "@/components/StyledLabel/keys"
import {debounce} from "@/services/common";

const modelValue = defineModel<boolean>()
const props = withDefaults(defineProps<Partial<{
    size: 'small' | 'medium'
    value: string
    disabled: boolean
}>>(), {
    size: 'medium'
})

const {toggle, isChecked, disabled: groupDisabled} = inject(providerKey) || {}
const widget = inject(providerKeyOfStyledLabel, {})

const checked = computed(() => isChecked && props.value ? isChecked(props.value) : modelValue.value)
const disabled = computed(() => groupDisabled?.value || props.disabled)

const onClick = debounce(() => {
    if (props.disabled) return
    modelValue.value = !modelValue.value
    if (props.value && toggle) toggle(props.value)
})

Object.assign(widget, {click: onClick})
</script>

<template>
    <view :class="['styledCheckbox', size, {checked, disabled}]">
        <view class="container" @click="onClick">
            <view class="wrapper" />
            <view class="label" v-if="$slots.default">
                <slot />
            </view>
        </view>
    </view>
</template>

<style scoped>
.styledCheckbox {
    display: inline-block;
}

.styledCheckbox.disabled {
    opacity: .5;
    pointer-events: none;
}

.container {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
}

.styledCheckbox.small .wrapper {
    width: 36rpx;
    height: 36rpx;
}

.styledCheckbox.medium .wrapper {
    width: 48rpx;
    height: 48rpx;
}

.wrapper::before {
    content: '';
    border: 3rpx solid #061A2533;
    border-radius: 100%;
    box-sizing: border-box;
}

.styledCheckbox.small .wrapper::before {
    width: 24rpx;
    height: 24rpx;
}

.styledCheckbox.medium .wrapper::before {
    width: 36rpx;
    height: 36rpx;
}

.styledCheckbox.checked .wrapper::before {
    border: none;
    background: url("./hook.svg") center / contain no-repeat;
}

.label {
    font-size: 32rpx;
    line-height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
}
</style>