<script setup lang="ts">
import TencentCloudChat from "@tencentcloud/chat";
import type {fetchMessagesOfConversation} from "@/services/theTencentIMService";
import EndThisConversationPrompt from "@/components/EndThisConversation/EndThisConversationPrompt.vue";
import ChatMessageLayout from "@/components/ChatMessage/ChatMessageLayout.vue";
import ChatShareProduct from "@/components/ChatShareProduct/ChatShareProduct.vue";
import ChatShareCard from "@/components/ChatShareCard/ChatShareCard.vue";
import EndThisToAgentConversation from "@/components/EndThisToAgentConversation/EndThisToAgentConversation.vue";
import EndThisToAgentConversationText from "@/components/EndThisToAgentConversation/EndThisToAgentConversationText.vue";
import {computed} from "vue";

defineProps<{
    message: Extract<Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number], {type: TencentCloudChat.TYPES.MSG_CUSTOM}>
}>()

const sideType = computed(() => import.meta.env.VITE_APPLICATION_USER_SIDE_TYPE === 'clientSide')

</script>

<template>
    <EndThisToAgentConversation v-if="message.payload.type === 'conversationEnded' && sideType" :message="message" />
    <EndThisToAgentConversationText v-else-if="message.payload.type === 'conversationEndedText'" :message="message" />
    <EndThisConversationPrompt v-else-if="message.payload.type === 'requestToEndThisConversation'" :message="message" />
    <ChatMessageLayout :message="message" v-else-if="message.payload.type === 'shareProduct'">
        <ChatShareProduct :payload="message.payload.payload" />
    </ChatMessageLayout>
    <ChatMessageLayout :message="message" v-else-if="message.payload.type === 'shareLink'">
        <ChatShareCard :payload="message.payload.payload" />
    </ChatMessageLayout>
</template>

<style scoped>

</style>