<script setup lang="ts">
import type {fetchIncomeDetailByMonth} from "@/services/agent";

defineProps<{
    incomeInfo: Awaited<ReturnType<typeof fetchIncomeDetailByMonth>>['incomesInfo'][number]
}>()
</script>

<template>
    <view class="incomeRecordItem">
        <view class="main">
            <view class="summary">
                <view class="incomeProjectAndAmount">
                    <text class="incomeProject">{{incomeInfo.incomeProject}}</text>
                    <text class="incomeAmount">{{incomeInfo.incomeAmount}}</text>
                </view>
                <text class="orderNumber">订单编号：{{incomeInfo.orderNumber}}</text>
            </view>
        </view>
        <view class="footer">
            <text class="incomeTime">{{incomeInfo.incomeTime}}</text>
        </view>
    </view>
</template>

<style scoped>
.main {
    display: flex;
    align-items: center;
    column-gap: 12rpx;
}

.main::before {
    content: '';
    display: inline-block;
    width: 64rpx;
    height: 64rpx;
    border-radius: 50%;
    background: url("./income.svg") no-repeat center / contain;
}

.summary {
    display: flex;
    flex-direction: column;
    row-gap: 4rpx;
    flex: 1;
}

.incomeProjectAndAmount {
    width: 100%;
    display: flex;
    justify-content: space-between;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
}

.footer {
    display: flex;
    column-gap: 12rpx;
}

.footer::before {
    content: '';
    display: inline-block;
    width: 64rpx;
}

.incomeProject {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}

.orderNumber,
.incomeTime {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
</style>
