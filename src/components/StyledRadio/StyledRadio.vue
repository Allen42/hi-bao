<script setup lang="ts">
import {computed, inject} from "vue";
import {providerKey} from "@/components/StyledRadio/keys";
import {providerKey as providerKeyOfStyledLabel} from '@/components/StyledLabel/keys'
import {debounce} from "@/services/common";

// const modelValue = defineModel<boolean>()
const props = defineProps<{
    value?: unknown
    disabled?: boolean
}>()

const {toggle, isChecked, disabled: groupDisabled} = inject(providerKey) || {}
const widget = inject(providerKeyOfStyledLabel, {})

const checked = computed(() => isChecked && props.value ? isChecked(props.value) : false)
const disabled = computed(() => groupDisabled?.value || props.disabled)

const onClick = debounce(() => {
    if (props.disabled) return
    // modelValue.value = true
    if (props.value && toggle) toggle(props.value)
})

Object.assign(widget, {click: onClick})
</script>

<template>
    <view :class="['styledRadio', {checked, disabled}]">
        <view class="container" @click="onClick">
            <view class="wrapper" />
            <view class="label" v-if="$slots.default">
                <slot />
            </view>
        </view>
    </view>
</template>

<style scoped>
.styledRadio {
    display: inline-block;
}

.styledRadio.disabled {
    opacity: .5;
    pointer-events: none;
}

.container {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.wrapper {
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
}

.wrapper::before {
    content: '';
    width: 36rpx;
    height: 36rpx;
    border: 3rpx solid #061A2533;
    border-radius: 100%;
    box-sizing: border-box;
}

.styledRadio.checked .wrapper::before {
    border: none;
    background: url("./hook.svg") center / contain no-repeat;
}

.label {
    font-size: 32rpx;
    line-height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
}
</style>