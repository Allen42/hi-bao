<script setup lang="ts">
import {provide, toRef} from "vue";
import {providerKey} from "@/components/StyledCheckbox/keys";

const modelValue = defineModel<string[]>({default: []})
const props = defineProps<{
    disabled?: boolean
    block?: boolean
}>()
const disabled = toRef(props, 'disabled')

const isChecked = (value: string) => modelValue.value.includes(value)

const toggle = (value: string) => {
    if (isChecked(value)) modelValue.value = modelValue.value.filter(item => item !== value)
    else modelValue.value = modelValue.value.concat(value)
}

provide(providerKey, {toggle, isChecked, disabled})
</script>

<template>
    <view :class="['styledCheckboxGroup', {block}]">
        <view class="wrapper">
            <slot />
        </view>
    </view>
</template>

<style scoped>
.styledCheckboxGroup {
    display: inline-block;
}

.styledCheckboxGroup.block {
    display: block;
}

.wrapper {
    display: flex;
    align-items: center;
    column-gap: 24rpx;
}
</style>