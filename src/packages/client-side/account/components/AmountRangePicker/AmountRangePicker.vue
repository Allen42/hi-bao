<script setup lang="ts">
import {computed, ref} from 'vue'
import PopupAmountRangePicker from "@/packages/client-side/account/components/AmountRangePicker/PopupAmountRangePicker.vue";
withDefaults(defineProps<{
    label: string
    description?: string
    fields?: 'thousandUnit' | 'tenThousandUnit'
}>(), {fields: 'tenThousandUnit'})
const modelValue = defineModel<string>({default: ''})
const popupAmountRangePicker = ref<InstanceType<typeof PopupAmountRangePicker>>()
const isEmpty = computed(() => !modelValue.value)
const show = async () => {
    const result = await popupAmountRangePicker.value?.show(modelValue.value)
    if(!result) return
    modelValue.value = result
}
</script>

<template>
    <view :class="['amountRangePicker', {empty: isEmpty}]" @click="show">
        <view class="label">
            <text class="labelText">{{ label }}</text>
            <text class="description" v-if="description">{{ description }}</text>
        </view>
        <view class="value">{{isEmpty ? '请选择' : modelValue}}</view>
    </view>
    <PopupAmountRangePicker ref="popupAmountRangePicker" :title="label" :fields="fields"/>
</template>

<style scoped>
.amountRangePicker {
    position: relative;
    display: flex;
    padding: 30rpx 24rpx;
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    column-gap: 16rpx;
}
.amountRangePicker.empty .value {
    color: rgba(6, 26, 37, 0.20);
}
.amountRangePicker::after {
    content: '';
    position: absolute;
    left: 24rpx;
    right: 24rpx;
    bottom: 0;
    z-index: 1;
    height: 1rpx;
    background: rgba(6, 26, 37, 0.10);
}
.label {
    display: flex;
    flex-direction: column;
    justify-content: center;
    row-gap: 8rpx;
}
.labelText {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}
.description {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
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
    min-width: 36rpx;
    height: 36rpx;
    background: url("./arrow.svg") center / contain no-repeat;
}
</style>
