<script setup lang="ts">
import TencentCloudChat from "@tencentcloud/chat";
import type {fetchMessagesOfConversation} from "@/services/theTencentIMService";
import ChatMessageTextContent from "@/components/ChatMessage/ChatMessageTextContent.vue";
import ChatMessageImageContent from "@/components/ChatMessage/ChatMessageImageContent.vue";
import ChatMessageAudioContent from "@/components/ChatMessage/ChatMessageAudioContent.vue";
import ChatMessageVideoContent from "@/components/ChatMessage/ChatMessageVideoContent.vue";
import ChatMessageFileContent from "@/components/ChatMessage/ChatMessageFileContent.vue";
import ChatMessageLayout from "@/components/ChatMessage/ChatMessageLayout.vue";

defineProps<{
    message: Exclude<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number], {type: TencentCloudChat.TYPES.MSG_CUSTOM}>
}>()

</script>

<template>
    <ChatMessageLayout :message="message">
        <ChatMessageTextContent v-if="message.type === TencentCloudChat.TYPES.MSG_TEXT" :message="message" />
        <ChatMessageImageContent v-else-if="message.type === TencentCloudChat.TYPES.MSG_IMAGE" :message="message" />
        <ChatMessageVideoContent v-else-if="message.type === TencentCloudChat.TYPES.MSG_VIDEO" :message="message" />
        <ChatMessageFileContent v-else-if="message.type === TencentCloudChat.TYPES.MSG_FILE" :message="message" />
        <ChatMessageAudioContent v-else-if="message.type === TencentCloudChat.TYPES.MSG_AUDIO" :message="message" />
    </ChatMessageLayout>
</template>

<style scoped>

</style>