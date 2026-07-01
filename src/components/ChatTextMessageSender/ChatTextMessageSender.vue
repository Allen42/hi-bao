<script setup lang="ts">
import {computed, inject, ref} from "vue";
import TencentCloudChat from "@tencentcloud/chat";
import {readyForTencentIMService} from "@/services/theTencentIMService";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {providerKeyOfC2CConversation, providerKeyOfEventListener} from "@/components/ChatConversation/keys";

const context = inject(providerKeyOfC2CConversation)
const emittery = inject(providerKeyOfEventListener)

const content = ref('')
const isEmpty = computed(() => !content.value)

const sendTextMessage = wrapWithErrorMessage(async () => {
    const chat = await readyForTencentIMService()
    const to = context?.userProfiles.to.userId
    if (!to) throw new Error('缺少目标用户ID')
    const message = chat.createTextMessage({conversationType: TencentCloudChat.TYPES.CONV_C2C, to, payload: {text: content.value}})
    emittery?.emit('sending', await chat.sendMessage(message))
    content.value = ''
})
</script>

<template>
    <view class="chatTextMessageSender">
        <textarea class="content" auto-height maxlength="-1" disable-default-padding :show-confirm-bar="false" cursor-spacing="20" confirm-type="send" v-model="content" @confirm="sendTextMessage" />
        <button class="send" :disabled="isEmpty" @click="sendTextMessage">发送</button>
    </view>
</template>

<style scoped>
.chatTextMessageSender {
    border-radius: 34rpx;
    background: rgba(157, 185, 201, 0.16);
    display: flex;
    align-items: flex-end;
    padding: 8rpx;
    box-sizing: border-box;
    column-gap: 16rpx;
}

.content {
    flex: 1;
    min-height: 52rpx;
    padding-left: 26rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 30rpx;
}

.send {
    display: flex;
    align-items: center;
    height: 52rpx;
    font-size: 24rpx;
    line-height: 36rpx;
    color: white;
    background: #06C6D6;
    padding: 0 20rpx;
    border-radius: 1000rpx;
}

.send[disabled] {
    opacity: .5;
    background: #06C6D6;
    color: white;
}
</style>