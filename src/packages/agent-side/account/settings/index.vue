<script setup lang="ts">
import {getCurrentInstance, onMounted, provide, reactive} from "vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {ensurePhoneNumberAuthenticated, fetchPersonalSettingInfo, logout} from "@/services/agent";
import {providerKey} from './key'
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import BasicSetting from "@/packages/agent-side/account/components/BasicSetting/BasicSetting.vue";
import {AuthenticationAuditStatus} from "@/types/agent/http";
import { onShow } from "@dcloudio/uni-app";

const instance = getCurrentInstance()?.proxy as any as {getOpenerEventChannel(): UniNamespace.EventChannel}
const eventChannel = instance.getOpenerEventChannel()

const personalSettingInfo = reactive<Awaited<ReturnType<typeof fetchPersonalSettingInfo>>>({
    auditStatus: AuthenticationAuditStatus.Pending,
    realNameStatus: 0,
    isSubmitted: false
})

const onLogout = wrapWithErrorMessage(async () => {
    await logout()
    await uni.showToast({title: '退出登录成功', icon: "none"})
    await uni.redirectTo({url: '/packages/agent-side/account/wechat-mini-program-phone-number-authentication/index'})
})

const toProfessional = async () => {
    const isAuthed = await ensurePhoneNumberAuthenticated()
    if (!isAuthed) return
    let jumpUrl = ''
    switch (personalSettingInfo.auditStatus) {
        case AuthenticationAuditStatus.NotSubmitted:
            jumpUrl = '/packages/agent-side/account/professional-accreditation/index'
            break;
        case AuthenticationAuditStatus.Pending:
            jumpUrl = !personalSettingInfo.isSubmitted ? `/packages/agent-side/account/professional-accreditation-review/index?pageStatus=1`
                : '/packages/agent-side/account/professional-accreditation-replenish/index'
            break;
        case AuthenticationAuditStatus.ReviewedPendingSupplements:
        case AuthenticationAuditStatus.Rejected:
        case AuthenticationAuditStatus.Approved:
            jumpUrl = '/packages/agent-side/account/professional-accreditation-replenish/index'
            break;
        default:
            break;
    }
    await uni.navigateTo({url: jumpUrl})

}

const toRealNameAuthentication = async () => {
    const isAuthed = await ensurePhoneNumberAuthenticated()
    if (!isAuthed) return
    await uni.navigateTo({url: "/packages/agent-side/account/real-name-authentication/index"})
}

const onPersonalInfoSubmit = () => {
    eventChannel.emit('personalInfoSubmit')
}

async function fetchPersonalData() {
  Object.assign(personalSettingInfo, await fetchPersonalSettingInfo());
}

onMounted(wrapWithErrorMessage(fetchPersonalData));
onShow(wrapWithErrorMessage(fetchPersonalData));

provide(providerKey, {onPersonalInfoSubmit})
</script>

<template>
    <view class="settings">
        <view class="main">
            <BasicSetting />
            <view class="otherTitle">其他设置</view>
            <view class="authentications">
                <view class="realNameAuthentication" @click="toRealNameAuthentication">
                    <view class="professionalAccreditationContent">
                        <text class="title">实名认证</text>
                        <view class="realNameStatus" v-if="!personalSettingInfo.realNameStatus">待认证</view>
                        <view class="realNameStatus" v-if="personalSettingInfo.realNameStatus">已认证</view>
                    </view>
                </view>
                <view class="professionalAccreditation">
                    <view class="professionalAccreditationContent" @click="toProfessional">
                        <text class="title">专业认证</text>
                        <view class="accreditationResult" v-if="personalSettingInfo.auditStatus === AuthenticationAuditStatus.NotSubmitted">待认证</view>
                        <view class="accreditationResult" v-if="personalSettingInfo.auditStatus === AuthenticationAuditStatus.Pending">审核中</view>
                        <view class="accreditationResult" v-if="personalSettingInfo.auditStatus === AuthenticationAuditStatus.Approved">已审核</view>
                        <view class="accreditationResult" v-if="personalSettingInfo.auditStatus === AuthenticationAuditStatus.Rejected">审核未通过</view>
                        <view class="accreditationResult" v-if="personalSettingInfo.auditStatus === AuthenticationAuditStatus.ReviewedPendingSupplements">已审核（待补充资料）</view>
                    </view>
                </view>
            </view>
            <!-- TODO:缺交互/视觉 隐藏隐私管理-->
<!--            <view class="privacy">-->
<!--                <navigator class="privacyManagement" url="">-->
<!--                    <text class="title">隐私管理</text>-->
<!--                </navigator>-->
<!--            </view>-->
<!--            <view class="subscription">-->
<!--                <navigator class="subscriptionManagement" url="/packages/agent-side/account/message-subscription/index">-->
<!--                    <text class="title">订阅管理</text>-->
<!--                </navigator>-->
<!--            </view>-->
            <view class="systemInformation">
                <navigator class="versionInfo" url="/packages/common/about-us/index">
                    <text class="title">版本信息</text>
                </navigator>
            </view>
        </view>
        <view class="footer">
            <StyledButton class="logout" size="large" block @click="onLogout">退出登录</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.settings {
    padding: 24rpx 24rpx calc(env(safe-area-inset-bottom) + 24rpx);
    background-color: #F6F7FA;
    box-sizing: border-box;
}

.main {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}

.otherTitle {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}

.authentications,
.privacy,
.subscription,
.systemInformation {
    display: flex;
    flex-direction: column;
    padding: 0 24rpx;
    background: #fff;
    border-radius: 20rpx;
}

.realNameAuthentication,
.professionalAccreditation,
.privacyManagement,
.subscriptionManagement,
.versionInfo {
    display: flex;
    padding: 30rpx 0;
    justify-content: space-between;
    align-items: center;
}

.realNameAuthentication::after,
.professionalAccreditation::after,
.privacyManagement::after,
.subscriptionManagement::after,
.versionInfo::after {
    content: '';
    display: inline-block;
    width: 48rpx;
    height: 48rpx;
    background: url("./right.svg") no-repeat center / contain;
}

.title {
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 48rpx;
    display: flex;
    align-items: center;
    column-gap: 12rpx;
}

.title::before {
    content: '';
    display: inline-block;
    width: 42rpx;
    height: 42rpx;
}

.realNameAuthentication .title::before {
    background: url("./realNameAuthentication.svg") no-repeat center / contain;
}

.professionalAccreditationContent {
    display: flex;
    justify-content: space-between;
    width: 100%;
}

.professionalAccreditation .title::before {
    background: url("./professionalAccreditation.svg") no-repeat center / contain;
}

.realNameStatus,
.accreditationResult {
  color: rgba(6, 20, 37, 0.80);
  font-size: 32rpx;
  line-height: 48rpx;
}

.privacyManagement .title::before {
    background: url("./privacyManagement.svg") no-repeat center / contain;
}

.subscriptionManagement .title::before {
    background: url("./subscriptionManagement.svg") no-repeat center / contain;
}

.versionInfo .title::before {
    background: url("./versionInfo.svg") no-repeat center / contain;
}

.footer {
    margin-top: 64rpx;
}
</style>
