<script setup lang="ts">
import {inject, onMounted, onUnmounted, ref} from "vue";
import TencentCloudChat from "@tencentcloud/chat";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {providerKeyOfC2CConversation, providerKeyOfEventListener} from "@/components/ChatConversation/keys";
import {finishCurrentDialogueOrder, queryCurrentDialogueOrder} from "@/services/client";
import {readyForTencentIMService} from "@/services/theTencentIMService";

const emittery = inject(providerKeyOfEventListener)
const context = inject(providerKeyOfC2CConversation)

const isDialogueOrderCreated = ref(false)

const endThisConversation = wrapWithErrorMessage(wrapWithLoadingPrompt(async () => {
    const userId = context?.userProfiles.to.userId
    if (!userId) throw new Error('缺少目标用户ID')
    await finishCurrentDialogueOrder(userId)
    isDialogueOrderCreated.value = false
}))

const loadData = wrapWithErrorMessage(async () => {
    const userId = context?.userProfiles.to.userId
    if (!userId) throw new Error('缺少目标用户ID')
    const isFailed = await queryCurrentDialogueOrder(userId).catch(() => true)
    if (isFailed) return
    isDialogueOrderCreated.value = true
})

onMounted(async () => {
    emittery?.on('sending', loadData)
    await loadData()
    const chat = await readyForTencentIMService()
    chat.on(TencentCloudChat.EVENT.MESSAGE_RECEIVED, loadData)
})
onUnmounted(async () => {
    emittery?.off('sending', loadData)
    const chat = await readyForTencentIMService()
    chat.off(TencentCloudChat.EVENT.MESSAGE_RECEIVED, loadData)
})
</script>

<template>
    <button class="endThisConversation" :hidden="!isDialogueOrderCreated" @click="endThisConversation">结束本次会话</button>
</template>

<style scoped>
.endThisConversation {
    display: block;
    height: 60rpx;
    padding: 0 16rpx 0 24rpx;
    border-radius: 30rpx 0 0 30rpx;
    background: rgba(6, 24, 37, 0.60);
    font-size: 28rpx;
    line-height: 60rpx;
    color: rgba(255, 255, 255, 0.85);
    position: absolute;
    top: 32rpx;
    right: 0;
    z-index: 1;
    animation: slideInLeft 300ms;
}

@keyframes slideInLeft {
    from {
        transform: translateX(100%);
    }
    to {
        transform: translateX(0);
    }
}
</style>