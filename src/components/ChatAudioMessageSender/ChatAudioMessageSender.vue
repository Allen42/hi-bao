<script setup lang="ts">
import {inject, onMounted, ref} from "vue";
import TencentCloudChat from "@tencentcloud/chat";
import {readyForTencentIMService} from "@/services/theTencentIMService";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {providerKeyOfC2CConversation, providerKeyOfEventListener} from "@/components/ChatConversation/keys";

const context = inject(providerKeyOfC2CConversation)
const emittery = inject(providerKeyOfEventListener)

const isRecording = ref(false)

const recorderManager = uni.getRecorderManager()

const sendAudioMessage = wrapWithErrorMessage(async () => {
    const to = context?.userProfiles.to.userId
    if (!to) throw new Error('缺少目标用户ID')
    const completed = new Promise((resolve, reject) => {
        recorderManager.onStop(resolve)
        recorderManager.onError(reject)
    })
    recorderManager.start({format: 'aac', encodeBitRate: 192000, numberOfChannels: 1, sampleRate: 44100, duration: 6e5})
    isRecording.value = true
    const result = await completed.finally(() => isRecording.value = false)
    const chat = await readyForTencentIMService()
    const message = chat.createAudioMessage({conversationType: TencentCloudChat.TYPES.CONV_C2C, to, payload: {file: result}})
    emittery?.emit('sending', await chat.sendMessage(message))
})

onMounted(async () => {
    try {
        const setting = await uni.getSetting();
        if (!setting.authSetting["scope.record"]) {
            await uni.authorize({ scope: "scope.record" });
        }
    } catch (err) {
        console.error("权限检查/申请失败:", err);
    }
});
</script>

<template>
    <button :class="['chatAudioMessageSender', {recording: isRecording}]" @touchstart="sendAudioMessage" @touchend="recorderManager.stop()" @touchcancel="recorderManager.stop()">
        <slot>
            <view class="trigger">{{isRecording ? '松开 结束' : '按住 说话'}}</view>
        </slot>
    </button>
    <!-- #ifdef MP-WEIXIN -->
    <root-portal>
    <!-- #endif -->
        <view class="tips" :hidden="!isRecording">松开结束录制</view>
    <!-- #ifdef MP-WEIXIN -->
    </root-portal>
    <!-- #endif -->
</template>

<style scoped>
.trigger {
    height: 68rpx;
    font-size: 32rpx;
    line-height: 68rpx;
    text-align: center;
    color: rgba(6, 20, 37, 0.80);
    border-radius: 34rpx;
    background: rgba(157, 185, 201, 0.15);
}

.chatAudioMessageSender.recording .trigger {
    background: rgba(157, 185, 201, 0.30);
}

.tips {
    position: fixed;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    z-index: 10;
    width: 320rpx;
    height: 243rpx;
    border-radius: 32rpx;
    background: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    color: white;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    align-items: center;
    justify-content: center;
    animation: fadeIn 300ms;
}

.tips[hidden] {
    display: none;
}

.tips::before {
    content: '';
    display: block;
    width: 162rpx;
    height: 84rpx;
    background: url("./recording.svg") no-repeat center / contain;
}

@keyframes fadeIn {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}
</style>
