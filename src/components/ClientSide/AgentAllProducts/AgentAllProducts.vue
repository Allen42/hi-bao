<script setup lang="ts">
import {onMounted, reactive} from "vue";
import {fetchAgentAllProducts} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import AgentAllProductItem from "@/components/ClientSide/AgentAllProductItem/AgentAllProductItem.vue";

const agentAllProducts = reactive<Awaited<ReturnType<typeof fetchAgentAllProducts>>>({
    isEmpty: false,
    products: [],
    productAmount: ''
})

const props = defineProps<{
    agentId: string
}>()

onMounted(wrapWithErrorMessage(async () => {
    Object.assign(agentAllProducts, await fetchAgentAllProducts(props.agentId))
}))
</script>

<template>
    <view class="agentAllProducts">
        <view class="title">
            <text class="label">全部产品</text>
            <text class="value">{{agentAllProducts.productAmount}}</text>
        </view>
        <view class="main">
            <AgentAllProductItem v-for="(product, index) in agentAllProducts.products" :key="index" :product="product"/>
        </view>
    </view>
</template>

<style scoped>
.agentAllProducts {
    margin: 0 24rpx;
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    padding: 20rpx 0;
    border-radius: 20rpx;
    background: #fff;
}

.title {
    display: flex;
    align-items: center;
    column-gap: 16rpx;
    margin: 0 24rpx;
}

.title .label {
    color: #061225;
    font-size: 28rpx;
    line-height: 44rpx;
}

.title .value {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}

.main {
    display: flex;
    flex-direction: column;
    row-gap: 32rpx;
}
</style>