<script setup lang="ts">
import {reactive, ref} from "vue";
import Panel from "@/components/Tabs/Panel.vue";
import OrderItem from "@/packages/client-side/order/components/OrderItem/OrderItem.vue";
import {fetchOrdersOfClient} from "@/services/client";
import {OrderStatusFilterType} from "@/types/common";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import EndLine from "@/components/EndLine/EndLine.vue";
import EmptyData from "@/components/EmptyData/EmptyData.vue";

const props = defineProps<{
    defaultActiveStatus: OrderStatusFilterType | null
}>()
const defaultActive = props.defaultActiveStatus === OrderStatusFilterType.PendingEvaluated
const ordersOfClient = reactive<Awaited<ReturnType<typeof fetchOrdersOfClient>>>({
    orders: [],
    totalCount: 0,
    isEmpty: false,
    noMoreToLoad: true
})
const currentPage = ref(1)
const isLoaded = ref(false)
const loadMoreOrdersInPendingEvaluatedStatus = async () => {
    if(ordersOfClient.noMoreToLoad) return
    const {orders, noMoreToLoad} = await fetchOrdersOfClient({
        subStatus: OrderStatusFilterType.PendingEvaluated, current: ++currentPage.value, pageSize: 20
    })
    Object.assign(ordersOfClient, {noMoreToLoad})
    ordersOfClient?.orders?.push(...orders)
}

const loadOrdersInPendingEvaluatedStatus = wrapWithErrorMessage(async () => {
    if (isLoaded.value) return
    Object.assign(ordersOfClient, await fetchOrdersOfClient({
        subStatus: OrderStatusFilterType.PendingEvaluated, current: 1, pageSize: 20
    }))
    isLoaded.value = true
})
</script>

<template>
    <Panel class="ordersInPendingEvaluatedStatus" label="待评价" :defaultActive="defaultActive" @show="loadOrdersInPendingEvaluatedStatus">
        <scroll-view class="scrollContainer" scroll-y enable-back-to-top @scrolltolower="loadMoreOrdersInPendingEvaluatedStatus">
            <view class="main" v-if="ordersOfClient.orders.length > 0">
                <OrderItem v-for="(order, index) in ordersOfClient.orders" :key="index" :order="order"/>
                <EndLine v-if="ordersOfClient.noMoreToLoad" />
            </view>
            <EmptyData backgroundType="grey" v-if="ordersOfClient.isEmpty" />
        </scroll-view>
    </Panel>
</template>

<style scoped>
.ordersInPendingEvaluatedStatus {

}
.scrollContainer {
    height: 100%;
    overflow: hidden;
}
.main {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding-bottom: 100rpx;
    box-sizing: border-box;
}
</style>
