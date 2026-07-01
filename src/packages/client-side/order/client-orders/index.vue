<script setup lang="ts">
import {OrderStatusFilterType} from "@/types/common";
import Tabs from "@/components/Tabs/Tabs.vue";
import OrdersInAllStatuses from "@/packages/client-side/order/components/OrdersInAllStatuses/OrdersInAllStatuses.vue";
import OrdersInProcessingStatus from "@/packages/client-side/order/components/OrdersInProcessingStatus/OrdersInProcessingStatus.vue";
import OrdersInPendingEvaluatedStatus from "@/packages/client-side/order/components/OrdersInPendingEvaluatedStatus/OrdersInPendingEvaluatedStatus.vue";
import OrdersInFinishedStatus from "@/packages/client-side/order/components/OrdersInFinishedStatus/OrdersInFinishedStatus.vue";
import OrdersInClosedStatus from "@/packages/client-side/order/components/OrdersInClosedStatus/OrdersInClosedStatus.vue";

const props = defineProps<{
    orderStatusFilterType: OrderStatusFilterType | null
}>()
const defaultActiveStatus = Number(props.orderStatusFilterType || OrderStatusFilterType.All)
</script>

<template>
    <view class="clientOrders">
        <NavigationBar>订单</NavigationBar>
        <view class="main">
            <Tabs scrollable border>
                <view class="wrapper">
                    <OrdersInAllStatuses :defaultActiveStatus="defaultActiveStatus" />
                    <OrdersInProcessingStatus :defaultActiveStatus="defaultActiveStatus" />
                    <OrdersInPendingEvaluatedStatus :defaultActiveStatus="defaultActiveStatus" />
                    <OrdersInFinishedStatus :defaultActiveStatus="defaultActiveStatus" />
                    <OrdersInClosedStatus :defaultActiveStatus="defaultActiveStatus" />
                </view>
            </Tabs>
        </view>
    </view>
</template>

<style scoped>
.clientOrders {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100vh;
    background: #f6f7fa;
    box-sizing: border-box;
}
.main {
    display: flex;
    flex-direction: column;
    flex: 1;
    overflow: hidden;
}
.wrapper {
    height: 100%;
    padding-top: 16rpx;
    box-sizing: border-box;
}
</style>
