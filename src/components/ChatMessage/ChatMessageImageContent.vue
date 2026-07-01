<script setup lang="ts">
import {inject, reactive, toValue} from "vue";
import TencentCloudChat from "@tencentcloud/chat";
import type {ImageProps} from '@uni-helper/uni-app-types'
import {providerKey} from "@/components/ChatConversation/keys";
import type {fetchMessagesOfConversation} from "@/services/theTencentIMService";

const props = defineProps<{
    message: Extract<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number], {
        type: TencentCloudChat.TYPES.MSG_IMAGE
    }>
}>()

const mediaMessages = inject(providerKey)
const size = reactive({width: 0, height: 0})

const preview = async () => {
    const sources = toValue(mediaMessages)?.map((message) => ({
        url: message.type === TencentCloudChat.TYPES.MSG_IMAGE ? message.originalImage : message.videoUrl,
        type: message.type === TencentCloudChat.TYPES.MSG_IMAGE ? 'image' : 'video',
        ...message.type === TencentCloudChat.TYPES.MSG_VIDEO && {poster: message.payload}
    } as const)) || []
    const current = toValue(mediaMessages)?.findIndex(item => item === props.message)
    await new Promise(((resolve, reject) => uni.previewMedia({sources, current, success: resolve, fail: reject})))
}

const onLoad: ImageProps['onLoad'] = (event) => {
    const {width, height} = event.detail
    const {screenWidth} = uni.getWindowInfo()
    const [widthInRPX, heightInRPX] = [width, height].map(Number).map(value => value / screenWidth * 750)
    const maxWidth = 356, maxHeight = 356
    const ratio = Math.min( 1, maxWidth / widthInRPX, maxHeight / heightInRPX)
    Object.assign(size, {width: widthInRPX * ratio, height: heightInRPX * ratio})
}
</script>

<template>
    <image class="chatMessageImageContent" :style="{width: `${size.width}rpx`, height: `${size.height}rpx`}" :src="message.payload" @load="onLoad" @click="preview" />
</template>

<style scoped>
.chatMessageImageContent {
    border-radius: 12rpx;
}
</style>