<script setup lang="ts">
import {inject, toValue} from "vue";
import TencentCloudChat from "@tencentcloud/chat";
import type {fetchMessagesOfConversation} from "@/services/theTencentIMService";
import {providerKey} from "@/components/ChatConversation/keys";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const props = defineProps<{
    message: Extract<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number], {
        type: TencentCloudChat.TYPES.MSG_VIDEO
    }>
}>()

const mediaMessages = inject(providerKey)

const preview = wrapWithErrorMessage(async () => {
    const sources = toValue(mediaMessages)?.map((message) => ({
        url: message.type === TencentCloudChat.TYPES.MSG_IMAGE ? message.originalImage : message.videoUrl,
        type: message.type === TencentCloudChat.TYPES.MSG_IMAGE ? 'image' : 'video',
        ...message.type === TencentCloudChat.TYPES.MSG_VIDEO && {poster: message.payload}
    } as const)) || []
    const current = toValue(mediaMessages)?.findIndex(item => item === props.message)
    await new Promise(((resolve, reject) => uni.previewMedia({sources, current, success: resolve, fail: reject})))
})
</script>

<template>
    <view class="chatMessageVideoContent" @click="preview">
        <image class="snapshot" :src="message.payload" />
        <view class="duration">{{message.duration}}</view>
    </view>
</template>

<style scoped>
.chatMessageVideoContent {
    width: 160rpx;
    height: 280rpx;
    position: relative;
}

.chatMessageVideoContent::before {
    content: '';
    display: inline-block;
    width: 81rpx;
    height: 81rpx;
    background: url("./play.svg") center / contain no-repeat;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    z-index: 1;
}

.snapshot {
    width: 100%;
    height: 100%;
    border-radius: 12rpx;
}

.duration {
    position: absolute;
    right: 15rpx;
    bottom: 10rpx;
    z-index: 1;
    font-size: 20rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    line-height: 32rpx;
    color: white;
}
</style>