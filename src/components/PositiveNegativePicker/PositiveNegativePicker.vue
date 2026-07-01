<script setup lang="ts">
import {computed} from "vue";
import StyledRadioGroup from "@/components/StyledRadio/StyledRadioGroup.vue";
import StyledRadio from "@/components/StyledRadio/StyledRadio.vue";

defineProps<{
    label: string
    required?: boolean
    disabled?: boolean
}>()
const modelValue = defineModel<boolean>()

const value = computed({
    get: () => {
        if (typeof modelValue.value !== 'boolean') return ''
        return modelValue.value ? 'positive' : 'negative'
    },
    set: (value: string) => modelValue.value = ({'positive': true, 'negative': false, '': undefined})[value]
})
</script>

<template>
    <view :class="['positiveNegativePicker', {required}]">
        <view class="label">{{label}}</view>
        <view class="value">
            <StyledRadioGroup v-model="value" :disabled="disabled">
                <StyledRadio value="positive">
                    <slot name="positiveText">是</slot>
                </StyledRadio>
                <StyledRadio value="negative">
                    <slot name="negativeText">否</slot>
                </StyledRadio>
            </StyledRadioGroup>
        </view>
    </view>
</template>

<style scoped>
.positiveNegativePicker {
    display: flex;
    column-gap: 24rpx;
    height: 108rpx;
    padding: 0 24rpx;
    font-size: 32rpx;
}

.label {
    display: flex;
    align-items: center;
    color: rgba(6, 20, 37, 0.80);
}

.positiveNegativePicker.required .label::before {
    content: '*';
    color: #CC4242;
}

.value {
    flex: 1;
    height: 100%;
    display: flex;
    justify-content: flex-end;
    align-items: center;
}
</style>