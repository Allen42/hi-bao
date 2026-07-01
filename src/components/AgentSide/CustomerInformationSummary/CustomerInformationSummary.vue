<script setup lang="ts">
import {ref, watch} from "vue";
import {type fetchCustomerDetail, toggleStarOnCustomer} from "@/services/agent";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";

const props = defineProps<{
    customerInformationSummary: Partial<Pick<Awaited<ReturnType<typeof fetchCustomerDetail>>,
        | 'avatar' | 'nickname' | 'countOfVisitAgentHomepage' | 'intentionalProduct' | 'finishedProduct' | 'lastConversationDate'
        | 'isStarCustomer' | 'customerId'>>
}>()

const isStarCustomer = ref<boolean>()

const toggle = wrapWithErrorMessage(async () => {
    if (!props.customerInformationSummary.customerId) return
    await toggleStarOnCustomer(props.customerInformationSummary.customerId)
    isStarCustomer.value = !isStarCustomer.value
})

watch(() => props.customerInformationSummary.isStarCustomer, (value) => isStarCustomer.value = value)

</script>

<template>
    <view :class="['customerInformationSummary', {starCustomer: isStarCustomer}]">
        <view class="header">
            <view class="avatar">
                <DefaultAvatarFallback class="image" :src="customerInformationSummary.avatar" />
            </view>
            <view class="summary">
                <view class="top">
                    <view class="nickname">{{customerInformationSummary.nickname}}</view>
                    <button class="star" @click="toggle" />
                </view>
                <view class="countOfVisitAgentHomepage">代理人主页访问次数：{{customerInformationSummary.countOfVisitAgentHomepage}}次</view>
            </view>
        </view>
        <view class="main">
            <view class="intentionalProduct">
                <text class="label">意向产品：</text>
                <text class="value">{{customerInformationSummary.intentionalProduct}}</text>
            </view>
            <view class="finishedProduct">
                <text class="label">成交产品：</text>
                <text class="value">{{customerInformationSummary.finishedProduct}}</text>
            </view>
            <view class="lastConversationDate">
                <text class="label">最后对话日期：</text>
                <text class="value">{{customerInformationSummary.lastConversationDate}}</text>
            </view>
        </view>
    </view>
</template>

<style scoped>
.customerInformationSummary {
    border-radius: 20rpx;
    border: 1rpx solid rgba(6, 28, 37, 0.02);
    background: url("./background.png") center / cover no-repeat;
    padding: 24rpx;
    width: 686rpx;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    margin: 0 auto;
}

.header {
    display: flex;
    align-items: center;
    column-gap: 12rpx;
}

.avatar {
    width: 110rpx;
    height: 110rpx;
    border-radius: 100%;
    border: 3rpx solid white;
    box-sizing: border-box;
    box-shadow: 0 0 7rpx 0 rgba(34, 82, 197, 0.25);
}

.image {
    width: 100%;
    height: 100%;
    border-radius: 100%;
}

.summary {
    display: flex;
    flex-direction: column;
    row-gap: 4rpx;
    flex: 1;
    overflow: hidden;
}

.top {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.nickname {
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    min-height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
}

.star {
    position: relative;
    flex-shrink: 0;
    width: 36rpx;
    height: 36rpx;
    background: url("./star.svg") center / contain no-repeat;
}

.customerInformationSummary.starCustomer .star {
    background-image: url("./star_full.svg");
}

.star::before {
    content: '';
    display: inline-block;
    width: 120%;
    height: 120%;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 1;
}

.countOfVisitAgentHomepage {
    font-size: 28rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    line-height: 44rpx;
    color: rgba(6, 24, 37, 0.40);
}

.main {
    padding: 16rpx;
    border-radius: 20rpx;
    background: rgba(255, 255, 255, 0.50);
    box-shadow: 0 6rpx 12rpx 0 white inset;
    backdrop-filter: blur(5.650000095367432rpx);
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
    position: relative;
}

.main::before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 31rpx;
    position: absolute;
    left: 38rpx;
    top: -17rpx;
    z-index: 1;
}

.label,
.value {
    font-size: 28rpx;
    line-height: 44rpx;
}

.label {
    color: rgba(6, 24, 37, 0.40);
}

.value {
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    color: rgba(6, 20, 37, 0.80);
}
</style>
