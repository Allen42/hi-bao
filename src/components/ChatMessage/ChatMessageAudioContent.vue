<script setup lang="ts">
import TencentCloudChat from "@tencentcloud/chat";
import type {fetchMessagesOfConversation} from "@/services/theTencentIMService";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const props = defineProps<{
    message: Extract<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number], {
        type: TencentCloudChat.TYPES.MSG_AUDIO
    }>
}>()

const playAudio = wrapWithErrorMessage(async () => {
    const innerAudioContext = uni.createInnerAudioContext()
    const completed = new Promise<void>((resolve, reject) => {
        innerAudioContext.onEnded(resolve)
        innerAudioContext.onError(reject)
    })
    innerAudioContext.src = props.message.audioUrl
    innerAudioContext.play()
    await completed
    innerAudioContext.destroy()
})
</script>

<template>
    <button :class="['chatMessageAudioContent', message.flow]" @click="playAudio">{{message.payload}}</button>
</template>

<style scoped>
.chatMessageAudioContent {
    min-width: 160rpx;
    max-width: 400rpx;
    height: 72rpx;
    border-radius: 12rpx;
    box-sizing: border-box;
    padding: 0 24rpx;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    column-gap: 16rpx;
    font-size: 32rpx;
    line-height: 48rpx;
}

.chatMessageAudioContent.in {
    flex-direction: row;
    background: white;
}

.chatMessageAudioContent.out {
    flex-direction: row-reverse;
    background: rgba(6, 198, 214, 0.60);
}

.chatMessageAudioContent::before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./audio.svg") no-repeat center / contain;
}

.chatMessageAudioContent.out::before {
    transform: rotateY(180deg);
}
</style>