<script setup lang="ts">
import {ref} from "vue";
import ChatTextMessageSender from "@/components/ChatTextMessageSender/ChatTextMessageSender.vue";
import ChatImageMessageSender from "@/components/ChatImageMessageSender/ChatImageMessageSender.vue";
import ChatVideoMessageSender from "@/components/ChatVideoMessageSender/ChatVideoMessageSender.vue";
import ChatFileMessageSender from "@/components/ChatFileMessageSender/ChatFileMessageSender.vue";
import ChatAudioMessageSender from "@/components/ChatAudioMessageSender/ChatAudioMessageSender.vue";

const isExpanded = ref(false)
const isVoiceMode = ref(false)
</script>

<template>
    <view :class="['chatInputPanel', {expanded: isExpanded, voiceMode: isVoiceMode}]">
        <view class="main">
            <button class="mode" @click="isVoiceMode = !isVoiceMode" />
            <ChatAudioMessageSender class="chatAudioMessageSender" v-show="isVoiceMode" />
            <ChatTextMessageSender class="chatTextMessageSender" v-show="!isVoiceMode" />
            <button class="addition" @click="isExpanded = !isExpanded" />
        </view>
        <view class="materials" :hidden="!isExpanded">
            <ChatImageMessageSender />
            <ChatVideoMessageSender />
            <ChatFileMessageSender />
        </view>
    </view>
</template>

<style scoped>
.chatInputPanel {
    background: white;
    padding-bottom: env(safe-area-inset-bottom);
}

.main {
    padding: 25rpx 32rpx;
    display: flex;
    align-items: flex-end;
    column-gap: 24rpx;
}

.chatTextMessageSender,
.chatAudioMessageSender {
    flex: 1;
    overflow: hidden;
}

.mode,
.addition {
    border-radius: 100%;
    position: relative;
    margin-bottom: 8rpx;
}

.mode::before,
.addition::before {
    content: '';
    display: block;
    width: 52rpx;
    height: 52rpx;
    background: center / contain no-repeat;
}

.mode::after,
.addition::after {
    content: '';
    display: inline-block;
    width: 100rpx;
    height: 100rpx;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    z-index: 1;
    border-radius: 100%;
}

.mode::before {
    background-image: url("voice.svg");
}

.chatInputPanel.voiceMode .mode::before {
    background-image: url("keyboard.svg");
}

.addition::before {
    background-image: url("addition.svg");
}

.chatInputPanel.expanded .addition::before {
    transform: rotate(45deg);
}

.materials {
    border-top: 1rpx solid rgba(6, 28, 37, 0.08);
    display: flex;
    column-gap: 84rpx;
    justify-content: center;
    padding: 48rpx 0;
}

.materials[hidden] {
    display: none;
}
</style>