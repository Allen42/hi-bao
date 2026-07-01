<script setup lang="ts">
import {onMounted, reactive, ref} from "vue";
import OrderPolicy from "@/components/AgentSide/OrderPolicy/OrderPolicy.vue";
import {fetchOrderDetail} from "@/services/agent";
import ContactTheOfficial from "@/components/ContactTheOfficial/ContactTheOfficial.vue";
import {APIError} from "@/services/common";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import PopupUploadPolicy from "@/components/AgentSide/PopupUploadPolicy/PopupUploadPolicy.vue";
import EmptyData from "@/components/EmptyData/EmptyData.vue";

const props = defineProps<{
    orderNumber: string
}>()

const popupUploadPolicy = ref<InstanceType<typeof PopupUploadPolicy>>()
const order = reactive<Partial<Awaited<ReturnType<typeof fetchOrderDetail>>>>({})

const loadOrderDetail = wrapWithErrorMessage(async () => {
    if(!props.orderNumber) throw new APIError('缺少订单号')
    Object.assign(order, await fetchOrderDetail(props.orderNumber))
})

onMounted(loadOrderDetail)

const handlePolicyAdded = () => {
    loadOrderDetail();
}

const addOrder = () => {
    popupUploadPolicy.value?.show(props.orderNumber)
}
</script>

<template>
    <scroll-view class="scrollView" scroll-y>
        <view class="agentOrderDetail">
            <view class="main">
                <OrderPolicy v-if="order.policyInfoArray && order.policyInfoArray?.length > 0"  :order="order"  @policy-added="handlePolicyAdded" />
                <view v-else class="emptyView">
                    <EmptyData description="暂未上传保单" background-type="grey" size="large"  />
                </view>
                <view class="add" @click="addOrder">添加保单</view>
            </view>
            <ContactTheOfficial />
        </view>
    </scroll-view>
    <PopupUploadPolicy ref="popupUploadPolicy" @policy-added="handlePolicyAdded"/>
</template>

<style scoped>
.scrollView {
    height: 100%;
    background-color: #F6F7FA;
}

.agentOrderDetail {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.main {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 24rpx;
    box-sizing: border-box;
    flex: 1;
}

.add {
    width: 702rpx;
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
    gap: 16rpx;
}

.add::before {
    content: '';
    width: 42rpx;
    height: 42rpx;
    flex-shrink: 0;
    background: url('./add.svg') no-repeat center / contain;
}

.emptyView {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}
</style>