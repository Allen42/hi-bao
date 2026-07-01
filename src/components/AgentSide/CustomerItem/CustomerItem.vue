<script setup lang="ts">
import qs from 'qs'
import type {fetchCustomerClassification} from "@/services/agent";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import chat from './chat.svg'
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";

defineProps<{
    customer: Awaited<ReturnType<typeof fetchCustomerClassification>>[number]
}>()
</script>

<template>
    <navigator :url="`/packages/agent-side/transaction/customer-information-details/index?${qs.stringify({customerId: customer.userId})}`">
        <view class="customerItem">
            <DefaultAvatarFallback class="avatar" :src="customer.avatarUrl" />
            <view class="summary">
                <view class="nickname">{{customer.nickname}}</view>
                <view class="lastSessionTime">{{customer.lastSessionTime}}</view>
            </view>
            <navigator :url="`/packages/agent-side/transaction/advisory-dialogue/index?${qs.stringify({userId: customer.userIdOfTencentInstantMessagingUserId})}`" @click.stop="">
                <StyledButton class="contact" :icon="chat" size="small" block>立即联系</StyledButton>
            </navigator>
        </view>
    </navigator>
</template>

<style scoped>
.customerItem {
    display: flex;
    height: 132rpx;
    align-items: center;
    padding: 0 32rpx;
}

.avatar :deep(image) {
    display: block;
    width: 72rpx;
    height: 72rpx;
    border: 2rpx solid rgba(6, 26, 37, 0.12);
    background: lightgray;
    border-radius: 100%;
}

.summary {
    margin-left: 24rpx;
    margin-right: 12rpx;
    flex: 1;
    overflow: hidden;
}

.nickname {
    font-size: 32rpx;
    line-height: 48rpx;
    height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.lastSessionTime {
    font-size: 24rpx;
    line-height: 36rpx;
    height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
}

.contact {
}
</style>