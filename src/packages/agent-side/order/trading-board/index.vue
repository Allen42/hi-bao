<script setup lang="ts">
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import Tabs from '@/components/Tabs/Tabs.vue';
import TotalSales from "@/packages/agent-side/order/components/TotalSales/TotalSales.vue";
import MonthlySales from "@/packages/agent-side/order/components/MonthlySales/MonthlySales.vue";
</script>

<template>
    <view class="tradingBoard">
        <NavigationBar hue="white">交易数据</NavigationBar>
        <Tabs :columnGap="64" theme="white">
            <TotalSales />
            <MonthlySales />
        </Tabs>
    </view>
</template>

<style scoped>
.tradingBoard {
    height: 100%;
    background: linear-gradient(180deg, #06C6D6 0%, #00A0E5 100%);
    display: flex;
    flex-direction: column;
}

.tradingBoard :deep(.tabs) {
    justify-content: center;
}
</style>