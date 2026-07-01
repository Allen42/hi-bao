<script setup lang="ts">
import insuranceProductLibrary from './insuranceProductLibrary.svg'
import receiveOrderOpportunities from './receiveOrderOpportunities.svg'
import receiveOrderAcceleration from './receiveOrderAcceleration.svg'
import consultationOneOnOnePaid from './consultationOneOnOnePaid.svg'
import starAgents from './starAgents.svg'
import nearbyAgents from './nearbyAgents.svg'
import identityVerificationTag from './identityVerificationTag.svg'
import exclusiveButler from './exclusiveButler.svg'
import dailyBenefits from './dailyBenefits.svg'
import basicMemberDailyReceiveOrderLimit from './basicMemberDailyReceiveOrderLimit.svg'
import advancedMemberDailyReceiveOrderLimit from './advancedMemberDailyReceiveOrderLimit.svg'
import superMemberDailyReceiveOrderLimit from './superMemberDailyReceiveOrderLimit.svg'
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue'
import MembershipProfileForMemberActivation
    from "@/packages/agent-side/account/components/MembershipProfileForMembershipActivation/MembershipProfileForMemberActivation.vue";
import MembershipPackages from "@/packages/agent-side/account/components/MembershipPackages/MembershipPackages.vue";
import {computed, onMounted, provide, ref, type UnwrapRef} from "vue";
import {type MembershipType, UserType} from "@/types/common";
import {providerKey} from "@/packages/agent-side/account/membership-activation/keys";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import StyledCheckbox from "@/components/StyledCheckbox/StyledCheckbox.vue";
import MemberServiceAgreement from "@/components/MemberServiceAgreement/MemberServiceAgreement.vue";
import StyledLabel from "@/components/StyledLabel/StyledLabel.vue";
import MembershipFunctionsForMembershipActivation
    from "@/packages/agent-side/account/components/MembershipFunctionsForMembershipActivation/MembershipFunctionsForMembershipActivation.vue";
import MembershipPrivilegesForMembershipActivation
    from "@/packages/agent-side/account/components/MembershipPrivilegesForMembershipActivation/MembershipPrivilegesForMembershipActivation.vue";
import PopupMembershipOpenTips from  "@/components/AgentSide/PopupMembershipOpenTips/PopupMembershipOpenTips.vue"
import PopupSuccessfulActivation from "@/packages/agent-side/account/components/PopupSuccessfulActivation/PopupSuccessfulActivation.vue";
import {
    fetchMembershipPackageId,
    fetchMembershipStatus,
    createTradingOrderForMembershipActivation, ensurePhoneNumberAuthenticated
} from "@/services/agent";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError, wrapWithOverrideError} from "@/services/common";

const agreed = ref(false)
const popupTipsRef = ref<InstanceType<typeof PopupMembershipOpenTips>>()
const popupSuccessfulActivation = ref<InstanceType<typeof PopupSuccessfulActivation>>()

const currentMembershipType = ref<UserType>(UserType.NormalUser)
const activeMembershipType = ref<MembershipType>(UserType.BasicMember)
const isHaveOpened = computed(() => currentMembershipType.value === activeMembershipType.value)
const basicMembershipFunctions = [
    {icon: insuranceProductLibrary, label: '保险产品库'},
    {icon: receiveOrderOpportunities, label: '抢单机会'},
    {icon: identityVerificationTag, label: '身份认证标签'},
    {icon: dailyBenefits, label: '每日福利'},
    {icon: basicMemberDailyReceiveOrderLimit, label: '每日抢单量'}
]
const advancedMembershipFunctions = [
    {icon: insuranceProductLibrary, label: '保险产品库'},
    {icon: receiveOrderOpportunities, label: '抢单机会'},
    {icon: receiveOrderAcceleration, label: '抢单加速'},
    {icon: identityVerificationTag, label: '身份认证标签'},
    {icon: dailyBenefits, label: '每日福利'},
    {icon: advancedMemberDailyReceiveOrderLimit, label: '每日抢单量'}
]
const superMembershipFunctions = [
    {icon: insuranceProductLibrary, label: '保险产品库'},
    {icon: receiveOrderOpportunities, label: '抢单机会'},
    {icon: receiveOrderAcceleration, label: '抢单加速'},
    {icon: consultationOneOnOnePaid, label: '咨询1V1付费'},
    {icon: starAgents, label: '明星代理人'},
    {icon: nearbyAgents, label: '附近代理人'},
    {icon: identityVerificationTag, label: '身份认证标签'},
    {icon: exclusiveButler, label: '专属管家'},
    {icon: dailyBenefits, label: '每日福利'},
    {icon: superMemberDailyReceiveOrderLimit, label: '每日抢单量'}
]

const changeActiveMembershipType = (selectedMembershipType: UnwrapRef<typeof activeMembershipType>) => {
    activeMembershipType.value = selectedMembershipType
}

const onPay = wrapWithErrorMessage(async () => {
    const isAuthed = await ensurePhoneNumberAuthenticated()
    if (!isAuthed) return
    const membershipPackageId = await fetchMembershipPackageId(activeMembershipType.value)
    if(!membershipPackageId) throw new Error('缺少套餐ID')
    const paymentOptions = await createTradingOrderForMembershipActivation(membershipPackageId)
    await wrapWithOverrideError(async () => await uni.requestPayment(paymentOptions), new APIError('您未完成支付'))()
    await uni.showToast({title: '支付成功'})
    await popupSuccessfulActivation.value?.show()
})

onMounted(async () => {
    const {initialMembershipType, membershipType} = await fetchMembershipStatus()
    currentMembershipType.value = membershipType
    activeMembershipType.value = initialMembershipType

    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const options = (currentPage as any).options || {}
    if (options.showTips === "true") {
        popupTipsRef.value?.show()
    }
})

provide(providerKey, {activeMembershipType, changeActiveMembershipType})
</script>

<template>
    <view class="membershipService">
        <NavigationBar>开通会员</NavigationBar>
        <view class="main">
            <MembershipProfileForMemberActivation />
            <MembershipPackages />
            <view class="wrapper">
                <scroll-view class="scrollView" scroll-y>
                    <view class="content">
                        <MembershipFunctionsForMembershipActivation :membershipFunctions="basicMembershipFunctions" :isActive="activeMembershipType === UserType.BasicMember" />
                        <MembershipFunctionsForMembershipActivation :membershipFunctions="advancedMembershipFunctions" :isActive="activeMembershipType === UserType.AdvancedMember" />
                        <MembershipFunctionsForMembershipActivation :membershipFunctions="superMembershipFunctions" :isActive="activeMembershipType === UserType.SuperMember" />
                        <MembershipPrivilegesForMembershipActivation />
                    </view>
                </scroll-view>
                <view class="footer">
                    <StyledButton class="openImmediately" size="large" type="primary" block :disabled="!agreed" @click="onPay">
                        {{ isHaveOpened ? '立即续费' : '立即开通' }}
                    </StyledButton>
                    <StyledLabel>
                        <view class="agreement">
                            <StyledCheckbox class="styledCheckbox" size="small" v-model="agreed" />
                            <text class="tip">确认{{ isHaveOpened ? '续费' : '开通' }}前请同意</text>
                            <MemberServiceAgreement class="memberServiceAgreement"/>
                        </view>
                    </StyledLabel>
                </view>
            </view>
        </view>
        <PopupMembershipOpenTips ref="popupTipsRef" />
        <PopupSuccessfulActivation ref="popupSuccessfulActivation" :user-type="activeMembershipType" />
    </view>
</template>

<style scoped>
.membershipService {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: url("./background.jpg") no-repeat center / 100%;
}

.main {
    flex: 1;
    padding-top: 40rpx;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.wrapper {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background-color: #fff;
    box-shadow: 0 8rpx 6rpx 0 rgba(255, 255, 255, 0.60);
    border-radius: 32rpx 32rpx 0 0;
}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.content {
    flex: 1;
    padding: 40rpx 0;
    display: flex;
    flex-direction: column;
    row-gap: 30rpx;
}

.footer {
    padding: 40rpx 32rpx calc(env(safe-area-inset-bottom) + 40rpx);
    background: #fff;
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
}

.agreement {
    display: flex;
    align-items: center;
}

.styledCheckbox {
    display: flex;
    align-items: center;
}

.tip,
.memberServiceAgreement.memberServiceAgreement :deep(view){
    font-size: 24rpx;
    line-height: 36rpx;
    opacity: 0.9;
}

.tip {
    color: rgba(6, 24, 37, 0.40);
}

.memberServiceAgreement.memberServiceAgreement :deep(view) {
    color: rgba(6, 20, 37, 0.80);
}
</style>
