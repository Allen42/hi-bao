<script setup lang="ts">
import {ref, reactive} from "vue";
import Panel from "@/components/Tabs/Panel.vue";
import OrderItem from "@/components/AgentSide/OrderItem/OrderItem.vue";
import {fetchOrdersOfAgent} from "@/services/agent";
import {OrderStatusFilterType} from "@/types/common";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import EndLine from "@/components/EndLine/EndLine.vue";
import EmptyData from "@/components/EmptyData/EmptyData.vue";

const props = defineProps<{
    defaultActiveStatus: OrderStatusFilterType | null
}>()
const defaultActive = props.defaultActiveStatus === OrderStatusFilterType.Finished
const ordersOfAgent = reactive<Awaited<ReturnType<typeof fetchOrdersOfAgent>>>({
    orders: [],
    totalCount: 0,
    isEmpty: false,
    noMoreToLoad: true
})
const currentPage = ref(1)
const isLoaded = ref(false)
const loadMoreOrdersInFinishedStatus = async () => {
    if(ordersOfAgent.noMoreToLoad) return
    const {orders, noMoreToLoad} = await fetchOrdersOfAgent({
        subStatus: OrderStatusFilterType.Finished, current: ++currentPage.value, pageSize: 20
    })
    Object.assign(ordersOfAgent, {noMoreToLoad})
    ordersOfAgent?.orders?.push(...orders)
}

const loadOrdersInFinishedStatus = wrapWithErrorMessage(async () => {
    if (isLoaded.value) return
    Object.assign(ordersOfAgent, await fetchOrdersOfAgent({
        subStatus: OrderStatusFilterType.Finished, current: 1, pageSize: 20
    }))
    isLoaded.value = true
})
</script>

<template>
    <Panel class="ordersInFinishedStatus" label="已完成" :defaultActive="defaultActive" @show="loadOrdersInFinishedStatus">
        <scroll-view class="scrollContainer" scroll-y enable-back-to-top @scrolltolower="loadMoreOrdersInFinishedStatus">
            <view class="main" v-if="ordersOfAgent.orders.length > 0">
                <OrderItem v-for="(order, index) in ordersOfAgent.orders" :key="index" :order="order"/>
                <EndLine v-if="ordersOfAgent.noMoreToLoad" />
            </view>
            <EmptyData backgroundType="grey" v-if="ordersOfAgent.isEmpty" />
        </scroll-view>
    </Panel>
</template>

<style scoped>
.ordersInFinishedStatus {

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
