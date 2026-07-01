<script setup lang="ts">
import {computed, ref} from "vue";
import {onLoad} from "@dcloudio/uni-app";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue"
import ChatInputPanel from "@/components/ChatInputPanel/ChatInputPanel.vue";
import MessageSubscriptionEntry from "@/components/MessageSubscriptionEntry/MessageSubscriptionEntry.vue";
import ChatConversation from "@/components/ChatConversation/ChatConversation.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {finishCurrentDialogueOrder, queryCurrentDialogueOrder, tryToLoginTencentIMService} from "@/services/client";
import {fetchChatC2CConversationProfile} from "@/services/client";
import ChatC2CConversationProvider from "@/components/ChatConversation/ChatC2CConversationProvider.vue";

const props = defineProps<{
    userId: string | null
}>()

const userProfiles = ref<Awaited<ReturnType<typeof fetchChatC2CConversationProfile>>>()
const title = computed(() => userProfiles.value?.to.nickname || '服务对话')

onLoad(wrapWithErrorMessage(async () => {
    if (!props.userId) throw new Error('缺少用户ID')
    userProfiles.value = await fetchChatC2CConversationProfile(props.userId)
}))
onLoad(wrapWithErrorMessage(tryToLoginTencentIMService))
const articleUrl = ref(`/packages/common/webView/index?url=${encodeURIComponent("https://mp.weixin.qq.com/s/1kio4eG-e5jmYfqUVnUtXA")}`)
</script>

<template>
    <ChatC2CConversationProvider
        v-if="userProfiles" :user-profiles="userProfiles" :query-current-dialogue-order="queryCurrentDialogueOrder"
        :finish-current-dialogue-order="finishCurrentDialogueOrder"
    >
        <view class="conversationWindow">
            <NavigationBar>{{title}}</NavigationBar>
            <MessageSubscriptionEntry class="messageSubscriptionEntry" :url="articleUrl" />
            <ChatConversation class="chatConversation" :conversation-id="`C2C${userId}`" />
            <ChatInputPanel v-if="userId" :to="userId" />
        </view>
    </ChatC2CConversationProvider>
</template>

<style scoped>
.conversationWindow {
    background: linear-gradient(180deg, #E9F6FB 27.26%, #FFF 100%);
    height: 100%;
    display: flex;
    flex-direction: column;
}

.messageSubscriptionEntry {
    margin: 16rpx 0;
}

.chatConversation {
    flex: 1;
    overflow: hidden;
}
</style>
