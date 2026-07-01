<script setup lang="ts">
import {onMounted, reactive} from "vue";
import {fetchMembershipProfile} from "@/services/agent";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";

const membershipProfile = reactive<Pick<Awaited<ReturnType<typeof fetchMembershipProfile>>, 'name' | 'profilePhoto' | 'tipText'>>({
    name: '',
    profilePhoto: '',
    tipText: ''
})

onMounted(async () => {
    Object.assign(membershipProfile, await fetchMembershipProfile())
})
</script>

<template>
    <view class="membershipProfileForActivation">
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
.membershipProfileForActivation {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.membershipProfileForActivation::after {
    content: '';
    display: inline-block;
    width: 180rpx;
    height: 138rpx;
    background: url("./trophy.png") no-repeat center / contain;
    margin-right: 18rpx;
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
    color: rgba(6, 20, 37, 0.80);
    font-size: 36rpx;
    line-height: 52rpx;
}

.tipText {
    color: rgba(6, 20, 37, 0.60);
    font-size: 24rpx;
    line-height: 36rpx;
}
</style>