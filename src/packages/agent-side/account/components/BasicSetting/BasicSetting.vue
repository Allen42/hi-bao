<script setup lang="ts">
import {ref, onMounted, inject} from "vue";
import AvatarChooser from "@/components/AvatarChooser/AvatarChooser.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {fetchPersonalBasicInfo, updateAgentProfilePhoto} from "@/services/agent";
import Introduction from "@/packages/agent-side/account/components/BasicSetting/Introduction.vue";
import PersonalTags from "@/packages/agent-side/account/components/BasicSetting/PersonalTags.vue";
import {providerKey} from "@/packages/agent-side/account/settings/key";

const profilePhoto = ref('')
const context = inject(providerKey)

const change = wrapWithErrorMessage(async (avatarUrl: string) => {
    await uni.showLoading({title: '上传中'})
    await updateAgentProfilePhoto(avatarUrl)
    uni.hideLoading()
    context?.onPersonalInfoSubmit()
})

onMounted(wrapWithErrorMessage(async () => {
    const personalBasicInfo = await fetchPersonalBasicInfo()
    profilePhoto.value = personalBasicInfo.profilePhoto
}))
</script>

<template>
    <view>
        <view class="basicTitle">基础资料设置</view>
        <view class="basicSetting">
            <view class="profilePhoto">
                <AvatarChooser label="职业形象照" v-model="profilePhoto" @change="change"/>
            </view>
            <Introduction />
            <PersonalTags />
        </view>
    </view>
</template>

<style scoped>
.basicTitle {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
    margin-bottom: 16rpx;
}
.basicSetting {
    border-radius: 20rpx;
    background: #FFFFFF;
}
.profilePhoto {
    position: relative;
}
.profilePhoto:after {
    content: '';
    position: absolute;
    left: 24rpx;
    right: 24rpx;
    bottom: 0;
    z-index: 1;
    height: 1rpx;
    background: rgba(6, 26, 37, 0.10);
}
</style>
