<script setup lang="ts">
import {onMounted, reactive} from "vue";
import OrderSummary from "@/components/AgentSide/OrderSummary/OrderSummary.vue";
import OrderProducts from "@/components/AgentSide/OrderProducts/OrderProducts.vue";
import OrderEvaluation from "@/components/AgentSide/OrderEvaluation/OrderEvaluation.vue";
import {fetchOrderDetail} from "@/services/agent";
import ContactTheOfficial from "@/components/ContactTheOfficial/ContactTheOfficial.vue";
import {APIError} from "@/services/common";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import qs from "qs";

const props = defineProps<{
    orderNumber: string
}>()

const order = reactive<Partial<Awaited<ReturnType<typeof fetchOrderDetail>>>>({})

const loadOrderDetail = wrapWithErrorMessage(async () => {
    if(!props.orderNumber) throw new APIError('缺少订单号')
    Object.assign(order, await fetchOrderDetail(props.orderNumber))
})

const toOrderDetail = () => {
    uni.navigateTo({
        url: `/packages/agent-side/order/order-policy-details/index?${qs.stringify({orderNumber: order.orderNumber})}`
    })
}

onMounted(loadOrderDetail)
</script>

<template>
    <scroll-view class="scrollView" scroll-y>
        <view class="agentOrderDetail">
            <view class="main">
                <OrderSummary :order="order" />
                <OrderProducts :order="order" />
                <OrderEvaluation :order="order" />
                <view class="agentEvaluation">
                    <view class="label">保单</view>
                    <view class="detail" @click="toOrderDetail">保单详情</view>
                </view>
            </view>
            <ContactTheOfficial />
        </view>
    </scroll-view>
</template>

<style scoped>
.scrollView {
    height: 100%;
    background-color: #F6F7FA;
}

.agentOrderDetail {
    padding-bottom: env(safe-area-inset-bottom);
}

.main {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 24rpx;
    box-sizing: border-box;
}

.detail {
    width: 654rpx;
    height: 104rpx;
    border-radius: 12rpx;
    background: rgba(6, 198, 214, 0.15);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 16rpx;
    color: #06C6D6;
    font-size: 32rpx;
    font-weight: bold;
}

.agentEvaluation {
    width: 702rpx;
    padding: 24rpx;
    box-sizing: border-box;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    border-radius: 20rpx;
    background: #FFF;
    box-shadow: 0 4rpx 8rpx 0 rgba(0, 0, 0, 0.02);
}
</style>