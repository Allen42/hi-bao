<script setup lang="ts">
import {computed, ref} from 'vue'
import PopupSearchInsuranceProductInfo from "@/packages/client-side/order/components/InsuranceProductInfoSummary/PopupSearchInsuranceProductInfo.vue";

const modelValue = defineModel<string>()
const popupSearchInsuranceProductInfo = ref<InstanceType<typeof PopupSearchInsuranceProductInfo>>()

const showPopupSearchOptions = async () => {
    const result = await popupSearchInsuranceProductInfo.value?.show('险种')
    if(!result) return
    modelValue.value = result
}
const isEmpty = computed(() => !modelValue.value)
</script>

<template>
    <view :class="['insuranceType', {empty: isEmpty}]" @click="showPopupSearchOptions">
        <view class="label">险种</view>
        <view class="value">{{isEmpty ? '选择险种' : modelValue}}</view>
    </view>
    <PopupSearchInsuranceProductInfo ref="popupSearchInsuranceProductInfo" />
</template>

<style scoped>
.insuranceType {
    height: 108rpx;
    display: flex;
    position: relative;
    padding: 0 24rpx;
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    column-gap: 16rpx;
}
.insuranceType::after {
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
    align-items: center;
}
.label::before {
    content: '*';
    color: #CC4242;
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
.insuranceType.empty .value {
    color: rgba(6, 26, 37, 0.20);
}
</style>
