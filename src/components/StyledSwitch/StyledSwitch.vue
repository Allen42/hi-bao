<script setup lang="ts">
import {inject} from "vue";
import {providerKey as providerKeyOfStyledLabel} from '@/components/StyledLabel/keys'
import {debounce} from "@/services/common";

const modelValue = defineModel<boolean>();
const props = defineProps<Partial<{
    disabled: boolean
}>>();
const widget = inject(providerKeyOfStyledLabel, {})

const onClick = debounce(() => {
    if (props.disabled) return
    modelValue.value = !modelValue.value
})

Object.assign(widget, {click: onClick})
</script>

<template>
    <view :class="['styledSwitch', {checked: modelValue}]" @click="onClick" />
</template>

<style scoped>
.styledSwitch {
    min-width: 50rpx;
    min-height: 30rpx;
    width: 100%;
    height: 100%;
    border-radius: 200rpx;
    box-sizing: border-box;
    position: relative;
    transition: background-color 0.3s;
    display: flex;
    align-items: center;
    background: #E2EAEF;
}

.styledSwitch.checked {
    background: #06C6D6;
}

.styledSwitch::before {
    content: '';
    display: inline-block;
    border-radius: 50%;
    background: #fff;
    height: calc(100% - 4rpx);
    aspect-ratio: 1 / 1;
    position: absolute;
    box-shadow: 0 3rpx 8rpx rgba(0, 0, 0, 0.15);
    left: 2rpx;
    top: 50%;
    transform: translateY(-50%);
    transition: all .3s;
}

.styledSwitch.checked::before {
    transform: translate(-100%, -50%);
    left: calc(100% - 4rpx);
}
</style>
