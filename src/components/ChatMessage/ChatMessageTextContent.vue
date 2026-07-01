<script setup lang="ts">
import TencentCloudChat from "@tencentcloud/chat";
import type {fetchMessagesOfConversation} from "@/services/theTencentIMService";

defineProps<{
    message: Extract<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number], {
        type: TencentCloudChat.TYPES.MSG_TEXT
    }>
}>()
</script>

<template>
    <view :class="['chatMessageTextContent', message.flow]">{{message.payload}}</view>
</template>

<style scoped>
.chatMessageTextContent {
    padding: 12rpx 24rpx;
    border-radius: 12rpx;
    max-width: 510rpx;
    box-sizing: border-box;
    font-size: 32rpx;
    line-height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
    word-break: break-all;
    white-space: pre-wrap;
}

.chatMessageTextContent.in {
    background: white;
}

.chatMessageTextContent.out {
    background: rgba(6, 198, 214, 0.60);
}
</style>