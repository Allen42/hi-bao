<script setup lang="ts">
import {inject} from "vue";
import TencentCloudChat from "@tencentcloud/chat";
import {readyForTencentIMService} from "@/services/theTencentIMService";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {providerKeyOfC2CConversation, providerKeyOfEventListener} from "@/components/ChatConversation/keys";

const context = inject(providerKeyOfC2CConversation)
const emittery = inject(providerKeyOfEventListener)

const sendFileMessage = wrapWithErrorMessage(async () => {
    const to = context?.userProfiles.to.userId
    if (!to) throw new Error('缺少目标用户ID')
    const result = await new Promise<UniApp.ChooseMessageFileSuccessCallbackResult>((resolve, reject) => {
        uni.chooseMessageFile({count: 1, success: resolve, fail: reject, type: 'file', extension: ['docx', 'doc', 'pdf']})
    }).catch(reason => reason as UniApp.GeneralCallbackResult)

    if (result.errMsg.toLowerCase().includes('cancel')) return
    if (!('tempFiles' in result)) throw new Error(result.errMsg)

    const chat = await readyForTencentIMService()
    const message = chat.createFileMessage({conversationType: TencentCloudChat.TYPES.CONV_C2C, to, payload: {file: result}})
    emittery?.emit('sending', await chat.sendMessage(message))
})
</script>

<template>
    <button @click="sendFileMessage">
        <slot>
            <view class="trigger">文件</view>
        </slot>
    </button>
</template>

<style scoped>
.trigger {
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
    align-items: center;
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 20, 37, 0.80);
}

.trigger::before {
    content: '';
    display: inline-block;
    border-radius: 12rpx;
    width: 88rpx;
    height: 88rpx;
    background: url("./file.svg") center / 44rpx no-repeat, rgba(157, 185, 201, 0.15);
}
</style>