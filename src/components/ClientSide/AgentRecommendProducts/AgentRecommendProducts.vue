<script setup lang="ts">
import {onMounted, reactive} from "vue";
import {fetchTopThreeProducts} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import AgentRecommendProductItem from "@/components/ClientSide/AgentRecommendProductItem/AgentRecommendProductItem.vue";

const props = defineProps<{
    agentId: string
}>()

const agentRecommendProducts = reactive<Awaited<ReturnType<typeof fetchTopThreeProducts>>>([])

onMounted(wrapWithErrorMessage(async () => {
    agentRecommendProducts.splice(0, Infinity, ...await fetchTopThreeProducts(props.agentId))
}))
</script>

<template>
    <view class="agentRecommendProducts">
        <view class="title">专家力荐</view>
        <scroll-view class="scrollView" scroll-x>
            <view class="main">
                <AgentRecommendProductItem v-for="(product, index) in agentRecommendProducts" :key="index" :product="product"/>
            </view>
        </scroll-view>
    </view>
</template>

<style scoped>
.agentRecommendProducts {
    margin: 0 24rpx;
    padding: 20rpx 24rpx 32rpx;
    border-radius: 20rpx;
    background: #fff;
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    position: relative;
}

.agentRecommendProducts::after {
    content: '';
    display: inline-block;
    width: 106rpx;
    height: 100%;
    position: absolute;
    right: 0;
    top: 0;
    background: url("./mask.png") no-repeat center / contain;
    z-index: 1;
}

.title {
    color: #061225;
    font-size: 28rpx;
    line-height: 44rpx;
}

.scrollView {
    width: 100%;
    overflow: hidden;
}

.main {
    display: flex;
    column-gap: 32rpx;
    padding-right: 30rpx;
    width: fit-content;
}
</style>