<script setup lang="ts">
import qs from 'qs'
import type {fetchChatConversations} from "@/services/agent";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";

defineProps<{
    chatConversation: Awaited<ReturnType<typeof fetchChatConversations>>[number]
}>()
</script>

<template>
    <navigator :url="`/packages/agent-side/transaction/advisory-dialogue/index?${qs.stringify({userId: chatConversation.userId})}`">
        <view :class="['chatConversationEntry', {starCustomer: chatConversation.isStarCustomer}]">
            <view class="avatar">
                <view class="unreadCount" :hidden="!chatConversation.hasUnreadMessages">{{ chatConversation.unreadCount }}</view>
                <DefaultAvatarFallback class="image" :src="chatConversation.avatar" />
            </view>
            <view class="content">
                <view class="nickname">{{ chatConversation.nickname }}</view>
                <view class="recentMessage">{{ chatConversation.recentMessage }}</view>
            </view>
            <view class="recentMessageTime">{{ chatConversation.recentMessageTime }}</view>
        </view>
    </navigator>
</template>

<style scoped>
.chatConversationEntry {
    display: flex;
    align-items: center;
    height: 132rpx;
    column-gap: 24rpx;
    padding: 0 32rpx;
}

.avatar {
    width: 72rpx;
    height: 72rpx;
    border-radius: 100%;
    border: 2rpx solid rgba(6, 26, 37, 0.12);
    position: relative;
}

.unreadCount {
    min-width: 28rpx;
    height: 28rpx;
    border-radius: 14rpx;
    border: 2rpx solid white;
    box-sizing: border-box;
    padding: 0 6rpx;
    text-align: center;
    background: #F84F52;
    font-size: 20rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    color: white;
    line-height: 28rpx;
    position: absolute;
    z-index: 1;
    top: -8rpx;
    right: -7rpx;
}

.image :deep(image) {
    width: 100%;
    height: 100%;
    border-radius: 100%;
}

.content {
    flex: 1;
    overflow: hidden;
}

.nickname {
    font-size: 32rpx;
    line-height: 48rpx;
    height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
    overflow: hidden;
    white-space: nowrap;
}

.chatConversationEntry.starCustomer .nickname::after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./star.svg") center / contain no-repeat;
    margin-left: 12rpx;
    vertical-align: -6rpx;
}

.recentMessage {
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.recentMessageTime {
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
    font-family: "HONORSansCN-Regular-digitsAndLetters", monospace;
}
</style>