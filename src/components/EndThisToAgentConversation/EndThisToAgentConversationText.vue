<script setup lang="ts">
import TencentCloudChat from "@tencentcloud/chat";
import {
    type fetchMessagesOfConversation,
} from "@/services/theTencentIMService";

defineProps<{
    message: Extract<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number], {type: TencentCloudChat.TYPES.MSG_CUSTOM}>
}>()

</script>

<template>
    <view class="endedTips">本次会话已结束</view>
</template>

<style scoped>
.endedTips {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    margin: 16rpx 0;
    text-align: center;
}
</style>
