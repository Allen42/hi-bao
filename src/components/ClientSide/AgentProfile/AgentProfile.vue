<script setup lang="ts">
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";
import { useAgentProfileForAgentProducts, useAgentProfileForContactInformation } from './hooks'
import {computed} from "vue";

const props = defineProps<{
    profile: ReturnType<typeof useAgentProfileForAgentProducts | typeof useAgentProfileForContactInformation>['agentProfile']
}>()

const VIPStatus = computed(() => {
    switch (props.profile.userType) {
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
            <view :class="[{'professionalCertification' : profile.isProfessionalCertification}]">
                <DefaultAvatarFallback class="avatar" :src="profile.avatar" />
            </view>
            <view class="basicInfo">
                <view class="realName">{{ profile.realName }}</view>
                <view class="practiceNumber">执业编号：{{profile.practiceNumber}}</view>
                <view class="realNameAuthenticationAndCompany">
                    <view class="realNameAuthentication">{{profile.isAlreadyRealNameAuthentication ? '已实名' : '未实名'}}</view>
                    <view class="subordinateCompany" v-if="profile.subordinateCompany">{{profile.subordinateCompany}}</view>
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

.vip .realName::after {
    content: '';
    display: inline-block;
    width: 42rpx;
    height: 42rpx;
    background: url("./vip.svg") no-repeat center / contain;
}

.basicMember .realName::after,
.advancedMember .realName::after,
.superMember .realName::after{
    content: '';
    display: block;
    width: 36rpx;
    height: 44rpx;
    background: no-repeat center / contain;
}

.basicMember .realName::after {
    background-image: url("./VIP1.PNG");
}

.advancedMember .realName::after {
    background-image: url("VIP2.png");
}

.superMember .realName::after {
    background-image: url("VIP3.png");
}

.professionalCertification {
    position: relative;
}

.professionalCertification::after {
    content: '';
    position: absolute;
    bottom: 6rpx;
    right: 6rpx;
    display: block;
    width: 28rpx;
    height: 28rpx;
    background: url("star.svg") no-repeat center / contain;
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