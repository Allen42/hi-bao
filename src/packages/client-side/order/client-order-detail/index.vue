<script setup lang="ts">
import {ref, onMounted, reactive, getCurrentInstance} from 'vue'
import OrderSummary from "@/packages/client-side/order/components/OrderSummary/OrderSummary.vue";
import OrderProducts from "@/packages/client-side/order/components/OrderProducts/OrderProducts.vue";
import OrderEvaluation from "@/packages/client-side/order/components/OrderEvaluation/OrderEvaluation.vue";
import {fetchOrderDetail} from "@/services/client";
import {APIError} from "@/services/common";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import PopupDonation from "@/packages/client-side/order/components/PopupDonation/PopupDonation.vue";
import PopupViewOrderPolicy from "@/packages/client-side/order/components/PopupViewOrderPolicy/PopupViewOrderPolicy.vue";
import ContactTheOfficial from "@/components/ContactTheOfficial/ContactTheOfficial.vue";
import PopupToast from "@/components/PopupToast/PopupToast.vue";

const props = defineProps<{
    orderNumber: string | null
    evaluate: string | null
}>()
const popupViewOrderPolicy = ref<InstanceType<typeof PopupViewOrderPolicy>>()
const popupDonation = ref<InstanceType<typeof PopupDonation>>()
const orderEvaluation = ref<InstanceType<typeof OrderEvaluation>>()
const popupToast = ref<InstanceType<typeof PopupToast>>()
const order = reactive<Partial<Awaited<ReturnType<typeof fetchOrderDetail>>>>({})

const instance = getCurrentInstance()?.proxy as any as {getOpenerEventChannel(): UniNamespace.EventChannel}
const eventChannel = instance.getOpenerEventChannel()

const onFetchOrderDetail = wrapWithErrorMessage(async () => {
    if(!props.orderNumber) throw new APIError('缺少订单号')
    Object.assign(order, await fetchOrderDetail(props.orderNumber))
})

const showPopupDonation = async () => {
    if(order.isDonated) return popupToast.value?.show({title: '您已为该订单打赏，感谢您的支持！', icon: 'success', duration: 2000})
    const confirm = await popupDonation.value?.show({agentAccountId: order.agentAccountId!, orderNumber: order.orderNumber!})
    if(!confirm) return
    await onFetchOrderDetail()
}

const onPayment = async () => {
    await onFetchOrderDetail()
    eventChannel.emit('payment')
}

onMounted(onFetchOrderDetail)
onMounted(async () => {
    if (props.evaluate) await orderEvaluation.value?.showPopupOrderEvaluation()
})
</script>

<template>
    <view class="clientOrderDetail">
        <NavigationBar>订单</NavigationBar>
        <scroll-view class="scrollView" scroll-y>
            <view class="container">
                <view class="main">
                    <OrderSummary :order="order" @payment="onPayment"/>
                    <OrderProducts :order="order"/>
                    <OrderEvaluation :order="order" @publishEvaluation="onFetchOrderDetail" ref="orderEvaluation"/>
                    <view class="viewPolicyAndReward">
                        <button class="viewPolicy" @click="popupViewOrderPolicy?.show(orderNumber)">查看保单</button>
                        <button class="donation" @click="showPopupDonation">打赏</button>
                    </view>
                </view>
                <ContactTheOfficial />
            </view>
        </scroll-view>
    </view>
    <PopupToast ref="popupToast" />
    <PopupDonation ref="popupDonation" />
    <PopupViewOrderPolicy ref="popupViewOrderPolicy" />
</template>

<style scoped>
.clientOrderDetail{
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100vh;
    background: #f6f7fa;
    box-sizing: border-box;
    padding-bottom: calc(env(safe-area-inset-bottom) + 24rpx);
}
.scrollView{
    flex: 1;
    overflow: hidden;
}
.container{
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    height: 100%;
}
.main {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    width: 100%;
    padding: 0 24rpx;
    margin-bottom: 60rpx;
    box-sizing: border-box;
}
.viewPolicyAndReward {
    display: flex;
    column-gap: 16rpx;
}
.viewPolicy,
.donation{
    display: flex;
    justify-content: center;
    align-items: center;
    flex: 1;
    height: 96rpx;
    font-size: 28rpx;
    border-radius: 12rpx;
    background: #FFFFFF;
    box-shadow: 0 4rpx 8rpx 0 rgba(0, 0, 0, 0.02);
}
.viewPolicy:before,
.donation:before {
    content: '';
    width: 52rpx;
    height: 52rpx;
    margin-right: 8rpx;
    background: no-repeat center / contain;
}
.viewPolicy:before {
    background-image: url("./viewPolicy.svg");
}
.donation:before {
    background-image: url("./giveTip.svg");
}
</style>
