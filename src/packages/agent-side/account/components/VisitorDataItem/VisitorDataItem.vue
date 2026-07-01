<script setup lang="ts">
import {type fetchVisitorDataByDate, fetchVisitorDataByMonth, fetchWeeklyVisitorData} from "@/services/agent";

defineProps<{
    noBorder: boolean
    visitorData: Awaited<ReturnType<typeof fetchVisitorDataByDate | typeof fetchWeeklyVisitorData | typeof fetchVisitorDataByMonth>>['visitors'][number]
}>()
</script>

<template>
    <view :class="['contentRow', {noBorder}]">
        <text class="visitDate">{{visitorData.visitDate}}</text>
        <text class="visitorCount">{{visitorData.visitorCount}}</text>
    </view>
</template>

<style scoped>
.visitorCount {
    width: 200rpx;
    text-align: center;
}

.visitDate {
    flex: 1;
}

.contentRow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 32rpx;
    height: 84rpx;
    position: relative;
    margin: 0 32rpx;
}

.contentRow::after {
    content: '';
    display: inline-block;
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 1rpx;
    background-color: rgba(6, 28, 37, 0.06);
}

.contentRow.noBorder::after {
    display: none;
}
</style>