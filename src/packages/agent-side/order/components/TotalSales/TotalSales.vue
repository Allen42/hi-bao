<script setup lang="ts">
import Panel from "@/components/Tabs/Panel.vue";
import {onMounted, reactive} from "vue";
import {fetchTotalSales} from "@/services/agent";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const totalSales = reactive<Awaited<ReturnType<typeof fetchTotalSales>>>({
    totalSalesAmount: '',
    policySalesTotalAmount: '',
    oneOnOneSalesTotalAmount: ''
})

onMounted(wrapWithErrorMessage(async () => {
    Object.assign(totalSales, await fetchTotalSales())
}))
</script>

<template>
    <Panel label="总销售额" defaultActive>
        <view class="totalSales">
            <view class="header">
                <text class="typeTitle">类型</text>
                <text class="amountTitle">金额（元）</text>
            </view>
            <view class="main">
                <view class="totalSalesAmount">
                    <text class="label">总销售额</text>
                    <text class="value">{{totalSales.totalSalesAmount}}</text>
                </view>
                <view class="policySalesTotalAmount">
                    <text class="label">保单销售总金额</text>
                    <text class="value">{{totalSales.policySalesTotalAmount}}</text>
                </view>
                <view class="oneOnOneSalesTotalAmount">
                    <text class="label">1V1销售总金额</text>
                    <text class="value">{{totalSales.oneOnOneSalesTotalAmount}}</text>
                </view>
            </view>
        </view>
    </Panel>
</template>

<style scoped>
.totalSales {
    margin-top: 24rpx;
    height: 100%;
    box-sizing: border-box;
    border-radius: 32rpx 32rpx 0 0;
    padding: 40rpx 0 calc(env(safe-area-inset-bottom) + 40rpx);
    background-color: #fff;
    display: flex;
    flex-direction: column;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 76rpx;
    padding: 0 32rpx;
    margin: 0 32rpx;
    background-color: rgba(6, 26, 37, 0.03);
    border-radius: 20rpx;
}

.typeTitle,
.amountTitle {
    color: rgba(6, 20, 37, 0.60);
    font-size: 28rpx;
    line-height: 44rpx;
}

.main {
    display: flex;
    flex-direction: column;
    margin-top: 8rpx;
}

.totalSalesAmount,
.policySalesTotalAmount,
.oneOnOneSalesTotalAmount {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 0 64rpx;
    height: 84rpx;
    position: relative;
}

.totalSalesAmount::after,
.policySalesTotalAmount::after,
.oneOnOneSalesTotalAmount::after {
    content: '';
    display: inline-block;
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 1rpx;
    background-color: rgba(6, 28, 37, 0.06);
}

.label {
    flex: 1;
}

.label,
.value {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
</style>