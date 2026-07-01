<script setup lang="ts">
import TencentCloudChat from "@tencentcloud/chat";
import type {fetchMessagesOfConversation} from "@/services/theTencentIMService";
import DocumentLink from "@/components/DocumentLink/DocumentLink.vue";

defineProps<{
    message: Extract<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number], {
        type: TencentCloudChat.TYPES.MSG_FILE
    }>
}>()

</script>

<template>
    <DocumentLink :src="message.fileUrl">
        <view :class="['chatMessageFileContent', message.fileType]">
            <view class="content">
                <view class="fileName">{{message.payload}}</view>
                <view class="fileSize">{{message.fileSize}}</view>
            </view>
        </view>
    </DocumentLink>
</template>

<style scoped>
.chatMessageFileContent {
    width: 510rpx;
    box-sizing: border-box;
    border-radius: 12rpx;
    padding: 24rpx;
    background: white;
    display: flex;
    column-gap: 24rpx;
    align-items: flex-start;
}

.chatMessageFileContent::after {
    content: '';
    display: inline-block;
    width: 92rpx;
    height: 92rpx;
    background: center / contain no-repeat;
}

.chatMessageFileContent.DOCX::after {
    background-image: url("./doc.svg");
}

.chatMessageFileContent.PDF::after {
    background-image: url("./pdf.svg");
}

.content {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    row-gap: 16rpx;
    flex: 1;
    overflow: hidden;
}

.fileName {
    font-size: 32rpx;
    line-height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
    word-break: break-all;
}

.fileSize {
    font-size: 28rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    line-height: 44rpx;
    color: rgba(6, 24, 37, 0.40);
}
</style>