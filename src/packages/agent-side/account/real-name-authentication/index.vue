<script setup lang="ts">
import {computed, onMounted, reactive} from "vue";
import {fetchAgentAccountInformation, tryToIdentityAuthentication} from "@/services/agent";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import TextInput from "@/components/TextInput/TextInput.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
// import NormalPicker from "@/components/NormalPicker/NormalPicker.vue";
import {CertificateType} from "@/types/common";

// const certificateTypes = [
//     {label: '身份证', value: CertificateType.IdentityCard},
//     {label: '居住证', value: CertificateType.ResidentialPass}
// ]

const form = reactive<Parameters<typeof tryToIdentityAuthentication>[0] & {
    isRealNameAuthenticated: boolean
    phoneNumber: string
}>({
    realName: '', identificationNumber: '', certificateType: CertificateType.IdentityCard, isRealNameAuthenticated: true, phoneNumber: ''
})

const disabled = computed(() => form.isRealNameAuthenticated)

// const indexOfCertificateType = computed({
//     get: () => certificateTypes.findIndex(({value}) => value === form.certificateType),
//     set: (index) => form.certificateType = certificateTypes[index].value
// })

const isFormValid = computed(() => {
    const {realName, identificationNumber} = form
    return [realName, identificationNumber].every(Boolean)
})

const submit = wrapWithErrorMessage(async () => {
    await wrapWithLoadingPrompt(tryToIdentityAuthentication)(form)
    await uni.redirectTo({url: '/packages/agent-side/account/real-name-authentication-success/index'})
})

onMounted(wrapWithErrorMessage(async () => {
    const {accountInformation} = await fetchAgentAccountInformation()
    Object.assign(form, accountInformation)
    form.certificateType = CertificateType.IdentityCard
}))
</script>

<template>
    <view class="realNameAuthentication">
        <view class="main">
            <view class="userPhoneNumber">
                <text>证件类型</text>
                <text>身份证</text>
            </view>
<!--            <view class="userPhoneNumber">-->
<!--              <text>手机号</text>-->
<!--              <text>{{form.phoneNumber}}</text>-->
<!--            </view>-->
<!--            <NormalPicker class="certificateType" label="证件类型" placeholder="请选择证件类型" :range="certificateTypes" range-key="label" :formatter="({label}) => label" v-model="indexOfCertificateType" :disabled="disabled" />-->
            <TextInput class="realName" placeholder="请输入证件上的真实姓名" label="真实姓名" v-model="form.realName" :disabled="disabled" />
            <TextInput class="theIDNumber" label="证件号码" placeholder="请输入证件号码" type="idcard" v-model="form.identificationNumber" :disabled="disabled" />
        </view>
<!--        <view class="tip">-->
<!--            <text class="tipText">-->
<!--                当前账号绑定手机为 {{form.phoneNumber}}，请填写手机号持有者的有效证件号码与真实姓名进行验证。-->
<!--                港澳台用户请选择《居住证》，并填写正确的号码方能完成实名认证。-->
<!--            </text>-->
<!--        </view>-->
        <view class="footer">
            <StyledButton class="submit" size="large" type="primary" block :disabled="!isFormValid || disabled" @click="submit">立即认证</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.realNameAuthentication {
    display: flex;
    flex-direction: column;
    padding-top: 24rpx;
    height: 100%;
    box-sizing: border-box;
    background: #F6F7FA;
    row-gap: 24rpx;
}

.main {
    border-radius: 20rpx;
    background: white;
    margin: 0 24rpx;
}

.userPhoneNumber {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 108rpx;
  width: 100%;
  padding: 0 24rpx;
  box-sizing: border-box;
  color: rgba(6, 20, 37, 0.80);
  font-size: 32rpx;
  line-height: 48rpx;
}

.realName, .certificateType, .theIDNumber {
    display: block;
    position: relative;
}

.userPhoneNumber::before,
.realName::before,
.certificateType::before {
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

.tip {
    display: flex;
    column-gap: 6rpx;
    margin: 0 24rpx;
}

.tip::before {
    content: '';
    display: inline-block;
    width: 22rpx;
    height: 36rpx;
    background: url("./tip.svg") no-repeat center / contain;
    flex-shrink: 0;
}

.tipText {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}

.footer {
    background: white;
    margin-top: auto;
    padding: 24rpx 32rpx max(24rpx, env(safe-area-inset-bottom));
}
</style>