<script setup lang="ts">
import {computed, onMounted, reactive} from 'vue'
import {fetchAgentProfile, updateAgentProfilePhoto} from "@/services/agent";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";
import type { CustomEvent } from '@uni-helper/uni-app-types'
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const profile = reactive<Partial<Pick<Awaited<ReturnType<typeof fetchAgentProfile>>,
    'isAlreadyRealNameAuthentication' | 'avatar' | 'realName' | 'practiceNumber' | 'subordinateCompany' | 'userType'>>>({})

const emit = defineEmits<{
    completeUploadProfilePhoto: []
}>()

onMounted(wrapWithErrorMessage(async () => {
    Object.assign(profile, await fetchAgentProfile())
}))

const uploadProfilePhoto = wrapWithErrorMessage(async (event: CustomEvent<{avatarUrl: string}>) => {
    await updateAgentProfilePhoto(event.detail.avatarUrl)
    Object.assign(profile, {avatar: event.detail.avatarUrl})
    emit('completeUploadProfilePhoto')
})
const VIPStatus = computed(() => {
    switch (profile.userType) {
        case 0:
            return ''
        case 1:
            return 'basicMember'
        case 2:
            return 'advancedMember'
        case 3:
            return 'superMember'
        default:
            return ''
    }
})
</script>

<template>
    <view :class="['agentProfile', VIPStatus, {'alreadyRealNameAuthentication': profile.isAlreadyRealNameAuthentication}]">
        <view class="header">
            <button open-type="chooseAvatar" @chooseavatar="uploadProfilePhoto">
                <DefaultAvatarFallback class="avatar" :src="profile.avatar" />
            </button>
            <view class="basicInfo">
                <view class="realName">{{ profile.realName }}</view>
                <view class="practiceNumber" v-if="profile.practiceNumber">执业编号：{{profile.practiceNumber}}</view>
                <view class="realNameAuthenticationAndCompany">
                    <view class="realNameAuthentication">{{profile.isAlreadyRealNameAuthentication ? '已实名' : '未实名'}}</view>
                    <view class="subordinateCompany" wx:if="profile.practiceNumber">{{profile.subordinateCompany}}</view>
                </view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.agentProfile {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 16rpx;
    padding: 0 24rpx;
}

.header {
    width: 100%;
    display: flex;
    align-items: center;
    column-gap: 16rpx;
}

.avatar :deep(image) {
    width: 124rpx;
    height: 124rpx;
    border-radius: 100%;
    border: 5rpx solid #fff;
    box-shadow: 0 0 8rpx 0 rgba(34, 82, 197, 0.25);
}

.basicInfo {
    flex: 1;
    display: flex;
    flex-direction: column;
    row-gap: 4rpx;
    justify-content: space-between;
}

.realName {
    font-size: 40rpx;
    position: relative;
    color: #061225;
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.basicMember .realName::after,
.advancedMember .realName::after,
.superMember .realName::after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 44rpx;
    background: no-repeat center / contain;
}

.basicMember .realName::after {
     background-image: url("./VIP1.svg");
}

.advancedMember .realName::after {
    background-image: url("VIP2.svg");
}

.superMember .realName::after {
    background-image: url("VIP3.svg");
}

.practiceNumber {
    color: rgba(6, 24, 37, 0.40);
    font-size: 20rpx;
    line-height: 32rpx;
    display: flex;
    align-items: center;
    column-gap: 4rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.realNameAuthenticationAndCompany {
    display: flex;
    column-gap: 24rpx;
    align-items: center;
}

.realNameAuthentication,
.subordinateCompany {
    display: flex;
    align-items: center;
    column-gap: 4rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
}

.practiceNumber::before,
.realNameAuthentication::before,
.subordinateCompany::before {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
}

.practiceNumber::before {
    background: url("./practiceNumber.svg") no-repeat center / contain;
}

.realNameAuthentication::before {
    background: url("./realNameAuthentication.svg") no-repeat center / contain;
}

.subordinateCompany::before {
    background: url("./subordinateCompany.svg") no-repeat center / contain;
}
</style>