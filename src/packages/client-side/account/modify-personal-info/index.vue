<script setup lang="ts">
import {getCurrentInstance, onMounted, reactive, ref} from "vue";
import {fetchMyProfile, modifyPersonalInfo, checkAndTriggerLogin, isWechatMiniProgramPhoneNumberAuthenticated} from '@/services/client'
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import NicknameInput from "@/components/NicknameInput/NicknameInput.vue";
import MobilePhoneNumberInput from "@/components/MobilePhoneNumberInput/MobilePhoneNumberInput.vue";
import AvatarChooser from "@/components/AvatarChooser/AvatarChooser.vue";
import PopupToast from "@/components/PopupToast/PopupToast.vue";

const form = reactive({
    profilePhoto: '',
    nickname: '',
    phoneNumber: '',
    realName: '',
    identityCard: '',
    identityCardType: 1
})
const popupToast = ref<InstanceType<typeof PopupToast>>()
const instance = getCurrentInstance()?.proxy as any as {getOpenerEventChannel(): UniNamespace.EventChannel}
const eventChannel = instance.getOpenerEventChannel()
onMounted(wrapWithErrorMessage(async () => {
    const {isRealNameAuthentication, ...currentPersonalInfo} = await fetchMyProfile()
    Object.assign(form, currentPersonalInfo)
}))
const submit = wrapWithErrorMessage(async () => {
    await wrapWithLoadingPrompt(modifyPersonalInfo)(form)
    await popupToast.value?.show({title: '修改成功', icon: 'success'})
    await uni.navigateBack()
    eventChannel.emit('personalInfoSubmit')
})
const jumpAuthentication = async () => {
    await checkAndTriggerLogin();
    if (isWechatMiniProgramPhoneNumberAuthenticated()) {
        return await uni.navigateTo({url: '/packages/client-side/account/real-name-authentication/index'})
    }
}
</script>

<template>
    <view class="modifyPersonalInfo">
        <NavigationBar>修改资料</NavigationBar>
        <view class="container">
            <view class="baseInfo">
                <view class="baseInfoTitle">基础资料</view>
                <view class="baseInfoInputArea">
                    <AvatarChooser class="profilePhoto" label="头像" v-model="form.profilePhoto" />
                    <NicknameInput class="nickName" label="昵称" v-model="form.nickname" />
                    <MobilePhoneNumberInput class="phoneNumber" label="手机号" :disabled="!!form.phoneNumber" v-model="form.phoneNumber" />
                </view>
            </view>
            <view class="realNameAuthentication" v-if="form.realName && form.identityCard">
                <view class="realNameAuthenticationTitle">实名认证</view>
                <view class="realNameAuthenticationInputArea">
                    <view class="realName">
                        <text>姓名</text>
                        <input disabled name="realName" class="input" adjust-position type="text" v-model="form.realName">
                    </view>
                    <view class="identityCard">
                        <text>{{form.identityCardType === 1 ? '身份证' : '居住证'}}</text>
                        <input disabled name="identityCard" class="input" adjust-position type="text" v-model="form.identityCard">
                    </view>
                </view>
            </view>
            <view v-else class="realNameAuthenticationInputArea">
                <view class="toAuthentication" @click="jumpAuthentication">
                    <text>实名认证</text>
                    <view class="authentication">去认证</view>
                </view>
            </view>
        </view>
        <view class="footer">
            <StyledButton class="submit" block type="primary" size="large" @click="submit">保存信息</StyledButton>
        </view>
        <PopupToast ref="popupToast" />
    </view>
</template>

<style scoped>
.modifyPersonalInfo {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100vh;
    box-sizing: border-box;
}
.container{
    display: flex;
    flex-direction: column;
    row-gap: 32rpx;
    flex: 1;
    padding: 24rpx 24rpx 0 24rpx;
    background: #F6F7FA;
}
.profilePhoto,
.nickName{
    position: relative;
}
.baseInfo,
.realNameAuthentication {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}
.baseInfoTitle,
.realNameAuthenticationTitle{
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}
.baseInfoInputArea,
.realNameAuthenticationInputArea {
    display: flex;
    flex-direction: column;
    background: white;
    box-sizing: border-box;
    border-radius: 20rpx;
}
.realName,
.identityCard,
.toAuthentication {
    position: relative;
    height: 108rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-sizing: border-box;
    padding: 0 24rpx;
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
}

.profilePhoto:after,
.nickName:after,
.realName:after{
    content: '';
    display: block;
    position: absolute;
    left: 24rpx;
    right: 24rpx;
    bottom: 0;
    z-index: 1;
    height: 1rpx;
    background: rgba(6, 26, 37, 0.10);
}
.input {
    height: 100%;
    text-align: right;
}
.footer {
    padding: 24rpx 32rpx calc(env(safe-area-inset-bottom) + 24rpx) 32rpx;
}
.submit {
    display: block;
}
.authentication {
    display: flex;
    align-items: center;
    color: #06C6D6;
    font-size: 32rpx;
    line-height: 48rpx;
    column-gap: 8rpx;
}

.authentication::after {
    content: '';
    width: 36rpx;
    height: 36rpx;
    flex-shrink: 0;
    background: url("./arrow.svg") no-repeat center / contain;
}
</style>
