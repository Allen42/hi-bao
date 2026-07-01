<script setup lang="ts">
import {ref, reactive} from "vue";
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
const defaultActive = props.defaultActiveStatus === OrderStatusFilterType.All
const ordersOfClient = reactive<Awaited<ReturnType<typeof fetchOrdersOfClient>>>({
    orders: [],
    totalCount: 0,
    isEmpty: false,
    noMoreToLoad: true
})
const currentPage = ref(1)
const isLoaded = ref(false)
const loadMoreOrderInAllStatuses = async () => {
    if(ordersOfClient.noMoreToLoad) return
    const {orders, noMoreToLoad} = await fetchOrdersOfClient({
        subStatus: OrderStatusFilterType.All, current: ++currentPage.value, pageSize: 10
    })
    Object.assign(ordersOfClient, {noMoreToLoad})
    ordersOfClient?.orders?.push(...orders)
}

const loadOrderInAllStatuses = wrapWithErrorMessage(async (init?: boolean) => {
    if (isLoaded.value && !init) return
    Object.assign(ordersOfClient, await fetchOrdersOfClient({
        subStatus: OrderStatusFilterType.All, current: 1, pageSize: 10
    }))
    isLoaded.value = true
})
</script>

<template>
    <Panel class="orderInAllStatuses" label="全部" :defaultActive="defaultActive" @show="loadOrderInAllStatuses">
        <scroll-view class="scrollContainer" scroll-y enable-back-to-top @scrolltolower="loadMoreOrderInAllStatuses">
            <view class="main" v-if="ordersOfClient.orders.length > 0">
                <OrderItem v-for="(order, index) in ordersOfClient.orders" :key="index" :order="order" @payment="loadOrderInAllStatuses(true)"/>
                <EndLine v-if="ordersOfClient.noMoreToLoad" />
            </view>
            <EmptyData backgroundType="grey" v-if="ordersOfClient.isEmpty" />
        </scroll-view>
    </Panel>
</template>

<style scoped>
.orderInAllStatuses {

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
