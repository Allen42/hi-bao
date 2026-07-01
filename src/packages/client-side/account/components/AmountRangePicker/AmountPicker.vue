<script setup lang="ts">
import {computed} from "vue";
withDefaults(defineProps<{
    fields?: 'thousandUnit' | 'tenThousandUnit'
}>(), {fields: 'tenThousandUnit'})
const unitOptions = ['千', '万'] as const

const amountInfo = defineModel<{
    amount: string,
    unit: typeof unitOptions[number]
}>({default: {amount: '0', unit: '万'}})

const digits = computed(() => amountInfo.value.unit === '千' ? 1 : 3)

const pickerValue = computed({
    get: () => {
        const pickerList = amountInfo.value.amount.split('').map(Number)
        while(pickerList.length < digits.value) pickerList.unshift(0)
        return pickerList
    },
    set: (value) => amountInfo.value.amount = value.join('')
})

const toggleUnit = (unitOption: typeof unitOptions[number]) => {
    amountInfo.value.unit = unitOption
    amountInfo.value.amount = '0'
}
</script>

<template>
    <view class="amountPicker">
        <view class="unitSelector" v-if="fields === 'thousandUnit'">
            <view class="unitOptions">
                <view
                    :class="['unitOption', {'selected': unitOption === amountInfo.unit}]"
                    v-for="(unitOption, index) in unitOptions" :key="index" @click="toggleUnit(unitOption)"
                >{{unitOption}}</view>
            </view>
        </view>
        <picker-view class="pickerView" indicator-class="indicator" :value="pickerValue" @change="pickerValue = $event.detail.value" immediate-change>
            <picker-view-column v-for="digit in digits" :key="digit">
                <view class="pickerItem" v-for="number in 10" :key="number">{{number - 1}}</view>
            </picker-view-column>
        </picker-view>
    </view>
</template>

<style scoped>
.amountPicker {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
}
.unitSelector {
    margin: 0 20rpx 16rpx 0;
}
.unitOptions {
    display: flex;
    column-gap: 40rpx;
}
.unitOption {
    color: rgba(6, 24, 37, 0.40);
    text-align: center;
    font-size: 32rpx;
    line-height: 48rpx;
    padding: 4rpx 16rpx;
    box-sizing: border-box;
    border-radius: 12rpx;
}
.unitOption.selected {
    color: #06C6D6;
    background: rgba(6, 198, 214, 0.15);
}
.pickerView {
    width: 100%;
    height: 336rpx;
    overflow: hidden;
    text-align: center;
}
.pickerView :deep(.indicator) {
    visibility: hidden;
    height: 112rpx;
}
.pickerView :deep(.indicator)::before,
.pickerView :deep(.indicator)::after {
    display: none;
}
.pickerView .pickerItem {
    font-size: 32rpx;
    font-weight: bold;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    color: rgba(6, 20, 37, 0.80);
    line-height: 112rpx;
}
</style>
