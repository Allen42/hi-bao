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
const defaultActive = props.defaultActiveStatus === OrderStatusFilterType.Closed
const ordersOfClient = reactive<Awaited<ReturnType<typeof fetchOrdersOfClient>>>({
    orders: [],
    totalCount: 0,
    isEmpty: false,
    noMoreToLoad: true
})
const currentPage = ref(1)
const isLoaded = ref(false)
const loadMoreOrdersInClosedStatus = async () => {
    if(ordersOfClient.noMoreToLoad) return
    const {orders, noMoreToLoad} = await fetchOrdersOfClient({
        subStatus: OrderStatusFilterType.Closed, current: ++currentPage.value, pageSize: 20
    })
    Object.assign(ordersOfClient, {noMoreToLoad})
    ordersOfClient?.orders?.push(...orders)
}

const loadOrdersInClosedStatus = wrapWithErrorMessage(async () => {
    if (isLoaded.value) return
    Object.assign(ordersOfClient, await fetchOrdersOfClient({
        subStatus: OrderStatusFilterType.Closed, current: 1, pageSize: 20
    }))
    isLoaded.value = true
})
</script>

<template>
    <Panel class="ordersInClosedStatus" label="已关闭" :defaultActive="defaultActive" @show="loadOrdersInClosedStatus">
        <scroll-view class="scrollContainer" scroll-y enable-back-to-top @scrolltolower="loadMoreOrdersInClosedStatus">
            <view class="main" v-if="ordersOfClient.orders.length > 0">
                <OrderItem v-for="(order, index) in ordersOfClient.orders" :key="index" :order="order"/>
                <EndLine v-if="ordersOfClient.noMoreToLoad" />
            </view>
            <EmptyData backgroundType="grey" v-if="ordersOfClient.isEmpty" />
        </scroll-view>
    </Panel>
</template>

<style scoped>
.ordersInClosedStatus {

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
