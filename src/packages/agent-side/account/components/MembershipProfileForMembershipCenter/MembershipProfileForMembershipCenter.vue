<script setup lang="ts">
import {onMounted, reactive} from "vue";
import {fetchMembershipProfile} from "@/services/agent";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";

const membershipProfile = reactive<Awaited<ReturnType<typeof fetchMembershipProfile>>>({
    name: '',
    profilePhoto: '',
    tipText: '',
    isAdvancedMember: false,
    isSuperMember: false
})

onMounted(async () => {
    Object.assign(membershipProfile, await fetchMembershipProfile())
})
</script>

<template>
    <view :class="['membershipProfileForMembershipCenter', {
        advancedMember: membershipProfile.isAdvancedMember,
        superMember: membershipProfile.isSuperMember
    }]">
        <view class="wrapper">
            <DefaultAvatarFallback class="profilePhoto" :src="membershipProfile.profilePhoto"/>
            <view class="main">
                <view class="name">{{membershipProfile.name}}</view>
                <view class="tipText">{{membershipProfile.tipText}}</view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.membershipProfileForMembershipCenter {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.wrapper {
    flex: 1;
    display: flex;
    align-items: center;
    column-gap: 16rpx;
    margin-left: 32rpx;
}

.profilePhoto.profilePhoto :deep(image) {
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    border: 3rpx solid white;
    box-sizing: border-box;
}

.main {
    flex: 1;
    display: flex;
    flex-direction: column;
    row-gap: 4rpx;
}

.name {
    color: #fff;
    font-size: 36rpx;
    line-height: 52rpx;
}

.membershipProfileForMembershipCenter.advancedMember .name{
    color: #64441F;
}

.membershipProfileForMembershipCenter.superMember .name{
    color: #F5D6B7;
}

.tipText {
    color: rgba(255, 255, 255, 0.70);
    font-size: 24rpx;
    line-height: 36rpx;
}

.membershipProfileForMembershipCenter.advancedMember .tipText{
    color: rgba(100, 68, 31, 0.85);
}

.membershipProfileForMembershipCenter.superMember .tipText{
    color: rgba(255, 255, 255, 0.70);
}
</style>