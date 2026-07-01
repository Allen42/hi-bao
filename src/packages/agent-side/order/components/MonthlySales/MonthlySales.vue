<script setup lang="ts">
import Panel from "@/components/Tabs/Panel.vue";
import LineChart from "@/components/LineChart/LineChart.vue";
import {reactive, ref} from "vue";
import MonthPicker from "@/packages/agent-side/order/components/MonthPicker/MonthPicker.vue";
import {SalesType} from "@/types/agent/http";
import {fetchMonthlySales} from "@/services/agent";

const monthlySales = reactive<Awaited<ReturnType<typeof fetchMonthlySales>>>([])
const insuranceTypes = [
    {label: '1V1订单服务', value: SalesType.policySales},
    {label: '保单销售', value: SalesType.oneOnOneSales},
]
const activeInsuranceType = ref<SalesType>(SalesType.policySales)
const selectedTime = reactive({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
})

const monthPicker = ref<InstanceType<typeof MonthPicker>>()
const lineChart = ref<InstanceType<typeof LineChart>>()

const drawLineChart = async () => {
    await lineChart.value?.drawLineChart()
}

const onSelectTime = async () => {
    const time = await monthPicker.value?.show()
    if(!time) return
    Object.assign(selectedTime, time)
    await updateMonthlySales()
}

const onSelectInsuranceType = async (insuranceType: SalesType) => {
    activeInsuranceType.value = insuranceType
    await updateMonthlySales()
}

const updateMonthlySales = async () => {
    const {year, month} = selectedTime
    monthlySales.splice(0, Infinity, ...await fetchMonthlySales({type: activeInsuranceType.value, month: [`${year}-${month < 10 ? '0' + month : month}`]}))
    await drawLineChart()
}
</script>

<template>
    <Panel label="月销售额" @show="updateMonthlySales">
        <view class="monthlySales">
            <view class="filterArea">
                <text class="month" @click="onSelectTime">选择月份</text>
                <view class="insuranceTypes">
                    <view :class="['insuranceType', {active: activeInsuranceType === value}]"
                          v-for="({label, value}, index) in insuranceTypes" :key="index"  @click="() => onSelectInsuranceType(value)">
                        {{label}}
                    </view>
                </view>
            </view>
            <view class="data">
                <LineChart ref="lineChart" :xAxisTitle="`${selectedTime.month}月`" :data="monthlySales"/>
            </view>
        </view>
    </Panel>
    <MonthPicker ref="monthPicker"/>
</template>

<style scoped>
.monthlySales {
    margin-top: 24rpx;
    height: 100%;
    box-sizing: border-box;
    border-radius: 32rpx 32rpx 0 0;
    padding: 40rpx 0 calc(env(safe-area-inset-bottom) + 40rpx);
    background-color: #fff;
    display: flex;
    flex-direction: column;
    row-gap: 36rpx;
}

.filterArea {
    display: flex;
    justify-content: space-between;
    margin: 0 32rpx;
}

.month {
    display: flex;
    align-items: center;
    column-gap: 4rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}

.month::after {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: url("down.svg") no-repeat center / contain;
}

.insuranceTypes {
    display: flex;
    align-items: center;
    column-gap: 24rpx;
}

.insuranceType {
    padding: 6rpx 16rpx;
    border-radius: 200rpx;
    background-color: rgba(157, 185, 201, 0.15);
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
}

.insuranceType.active {
    background-color: rgba(6, 198, 214, 0.15);
    color: #06C6D6;
}

.data {
    margin: 0 auto;
}
</style>
