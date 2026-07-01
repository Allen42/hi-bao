<script setup lang="ts">
import {computed, inject} from "vue";
import type {fetchMessagesOfConversation} from "@/services/theTencentIMService";
import {providerKeyOfC2CConversation} from "@/components/ChatConversation/keys";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";
import qs from 'qs'

const props = defineProps<{
    message: Awaited<ReturnType<typeof fetchMessagesOfConversation>>['messages'][number]
}>()
const context = inject(providerKeyOfC2CConversation)

const sideType = computed(() => import.meta.env.VITE_APPLICATION_USER_SIDE_TYPE === 'clientSide')

const avatarOfSender = computed(() => {
    return {'in': context?.userProfiles.to.avatar, 'out': context?.userProfiles.from.avatar}[props.message.flow]
})

const nicknameOfSender = computed(() => {
    return {'in': context?.userProfiles.to.nickname, 'out': context?.userProfiles.from.nickname}[props.message.flow]
})

const jumpUserInfo = async () => {
    if(!sideType.value && props.message.flow !== 'out') {
        await uni.navigateTo({
            url: `/packages/agent-side/transaction/customer-information-details/index?${qs.stringify({customerId: context?.userProfiles.to.u_id})}`,
        })
    }
    if(sideType.value && props.message.flow !== 'out') {
        await uni.navigateTo({
            url: `/packages/client-side/session/contact-information/index?${qs.stringify({agentId: context?.userProfiles.to.a_id})}`,
        })
    }
}
</script>

<template>
    <view :class="['chatMessageLayout', message.flow]" >
        <view @click="jumpUserInfo">
            <DefaultAvatarFallback class="avatar" :src="avatarOfSender"/>
        </view>
        <view class="content">
            <view class="nickname">{{nicknameOfSender}}</view>
            <slot />
        </view>
    </view>
</template>

<style scoped>
.chatMessageLayout {
    display: flex;
    column-gap: 16rpx;
    align-items: flex-start;
    padding: 12rpx 32rpx;
}

.chatMessageLayout.in {
    flex-direction: row;
}

.chatMessageLayout.out {
    flex-direction: row-reverse;
}

.avatar :deep(image) {
    width: 72rpx;
    height: 72rpx;
    border-radius: 100%;
    border: 2rpx solid rgba(6, 26, 37, 0.12);
}

.content {
    display: flex;
    flex-direction: column;
    row-gap: 4rpx;
}

.chatMessageLayout.in .content {
    align-items: flex-start;
}

.chatMessageLayout.out .content {
    align-items: flex-end;
}

.nickname {
    font-size: 32rpx;
    line-height: 48rpx;
    height: 48rpx;
    color: rgba(6, 24, 37, 0.40);
}
</style>