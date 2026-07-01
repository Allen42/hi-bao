<script setup lang="ts">
import dayjs from "dayjs";
import {computed, onMounted, reactive, watch} from "vue";
import type {DatePickerValue, PickerViewOnChangeEvent} from '@uni-helper/uni-app-types'

const props = withDefaults(defineProps<{
    start?: DatePickerValue
    end?: DatePickerValue
    disabled?: boolean
}>(), {
    start: '1990-01-01',
    end: '2099-12-31',
})
const modelValue = defineModel<DatePickerValue>()
const dateValue = reactive([0, 0, 0])

const startYear = computed(() => dayjs(props.start).year() || 1990)
const endYear = computed(() => dayjs(props.end).year() || 2099)
const startMonth = computed(() => dayjs(props.start).month() + 1 || 1)
const endMonth = computed(() => dayjs(props.end).month() + 1 || 12)

const isSelectStartYear = computed(() => years.value[dateValue[0]] ===  startYear.value)
const isSelectEndYear = computed(() => years.value[dateValue[0]] ===  endYear.value)
const isSelectStartMonth = computed(() => months.value[dateValue[1]] === startMonth.value)
const isSelectEndMonth = computed(() => months.value[dateValue[1]] ===  endMonth.value)

const years = computed(() => {
    return new Array((endYear.value - startYear.value + 1) || 0).fill(null).map((_, step) => startYear.value + step)
})
const months = computed(() => {
    const start = isSelectStartYear.value ? startMonth.value : 1
    const end  = isSelectEndYear.value ? endMonth.value : 12
    return new Array(end - start + 1).fill(null).map((_, step) => start + step)
})
const days = computed(() => {
    const start = isSelectStartYear.value && isSelectStartMonth.value ? (dayjs(props.start).date() || 1) : 1
    const end = isSelectEndYear.value && isSelectEndMonth.value ? (dayjs(props.end).date() || 31) :
        getDaysInMonth(years.value[dateValue[0]], months.value[dateValue[1]])
    return new Array(end - start + 1).fill(null).map((_, step) => start + step)
})

function getDaysInMonth(year:number, month:number) {
    return dayjs().year(year).month(month - 1).endOf('month').date()
}

const dateInit = () => {
    const yearIndex = years.value.findIndex(year => year === dayjs(modelValue.value).year())
    const monthIndex = months.value.findIndex(month => month === dayjs(modelValue.value).month() + 1)
    const dayIndex = days.value.findIndex(day => day === dayjs(modelValue.value).date())
    dateValue.splice(0, Infinity, ...[yearIndex, monthIndex, dayIndex].map(item => item === -1 ? 0 : item))
}

const zeroFill = (number:number) => number < 10 ? '0' + number : String(number)

const change = (event: PickerViewOnChangeEvent) => {
    const value = event.detail.value
    dateValue.splice(0, Infinity, ...event.detail.value)
    const year = years.value[value[0]]
    const month = zeroFill(months.value[value[1]])
    const day = zeroFill(days.value[value[2]])
    modelValue.value = `${year}-${month}-${day}`
}
onMounted(dateInit)

watch(() => [props.start, props.end], () => {
    dateValue.splice(0, Infinity, ...[0, 0, 0])
    dateInit()
})
</script>

<template>
    <picker-view :class="['pickerView', {disabled}]" indicator-class="indicator" :value="dateValue" @change="change" immediate-change>
        <picker-view-column>
            <view class="years" v-for="(year,index) in years" :key="index">{{year}}年</view>
        </picker-view-column>
        <picker-view-column>
            <view class="months" v-for="(month,index) in months" :key="index">{{month}}月</view>
        </picker-view-column>
        <picker-view-column>
            <view class="days" v-for="(day,index) in days" :key="index">{{day}}日</view>
        </picker-view-column>
    </picker-view>
</template>

<style scoped>
.pickerView {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    text-align: center;
}
.pickerView::before {
    content: '';
    display: block;
    width: 100%;
    height: 112rpx;
    border-radius: 12rpx;
    background: rgba(157, 185, 201, 0.15);
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 1;
    pointer-events: none;
}
.pickerView.disabled::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 2;
}
.pickerView :deep(.indicator) {
    visibility: hidden;
    height: 112rpx;
}
.pickerView :deep(.indicator)::before,
.pickerView :deep(.indicator)::after {
    display: none;
}
.pickerView .years,
.pickerView .months,
.pickerView .days {
    font-size: 32rpx;
    font-weight: bold;
    color: rgba(6, 20, 37, 0.80);
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    line-height: 112rpx;
}
.pickerView.disabled .years,
.pickerView.disabled .months,
.pickerView.disabled .days{
    color: rgba(6, 26, 37, 0.20);
}
</style>
