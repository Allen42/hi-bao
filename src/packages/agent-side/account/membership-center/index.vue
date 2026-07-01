<script setup lang="ts">
import basicMemberInsuranceProductLibrary from './basicMemberInsuranceProductLibrary.svg'
import basicMemberReceiveOrderOpportunities from './basicMemberReceiveOrderOpportunities.svg'
import basicMemberIdentityVerificationTag from './basicMemberIdentityVerificationTag.svg'
import basicMemberDailyBenefits from './basicMemberDailyBenefits.svg'
import basicMemberDailyReceiveOrderLimit from './basicMemberDailyReceiveOrderLimit.svg'
import advancedMemberInsuranceProductLibrary from './advancedMemberInsuranceProductLibrary.svg'
import advancedMemberReceiveOrderOpportunities from './advancedMemberReceiveOrderOpportunities.svg'
import advancedMemberReceiveOrderAcceleration from './advancedMemberReceiveOrderAcceleration.svg'
import advancedMemberIdentityVerificationTag from './advancedMemberIdentityVerificationTag.svg'
import advancedMemberDailyBenefits from './advancedMemberDailyBenefits.svg'
import advancedMemberDailyReceiveOrderLimit from './advancedMemberDailyReceiveOrderLimit.svg'
import superMemberInsuranceProductLibrary from './superMemberInsuranceProductLibrary.svg'
import superMemberReceiveOrderOpportunities from './superMemberReceiveOrderOpportunities.svg'
import superMemberReceiveOrderAcceleration from './superMemberReceiveOrderAcceleration.svg'
import superMemberConsultationOneOnOnePaid from './superMemberConsultationOneOnOnePaid.svg'
import superMemberStarAgents from './superMemberStarAgents.svg'
import superMemberNearbyAgents from './superMemberNearbyAgents.svg'
import superMemberIdentityVerificationTag from './superMemberIdentityVerificationTag.svg'
import superMemberExclusiveButler from './superMemberExclusiveButler.svg'
import superMemberDailyBenefits from './superMemberDailyBenefits.svg'
import superMemberDailyReceiveOrderLimit from './superMemberDailyReceiveOrderLimit.svg'
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import MembershipProfileForMembershipCenter from "@/packages/agent-side/account/components/MembershipProfileForMembershipCenter/MembershipProfileForMembershipCenter.vue";
import {fetchMembershipStatus} from "@/services/agent";
import {onMounted, reactive} from "vue";
import MembershipCard from "@/packages/agent-side/account/components/MembershipCard/MembershipCard.vue";
import MembershipFunctionsForMembershipCenter from "@/packages/agent-side/account/components/MembershipFunctionsForMembershipCenter/MembershipFunctionsForMembershipCenter.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import MembershipPrivilegesForMembershipCenter from "@/packages/agent-side/account/components/MembershipPrivilegesForMembershipCenter/MembershipPrivilegesForMembershipCenter.vue";

const membershipStatus = reactive<Pick<Awaited<ReturnType<typeof fetchMembershipStatus>>, 'isBasicMember' |
    'isAdvancedMember' | 'isSuperMember' | 'navigationBarHue'>>({
    isBasicMember: false,
    isAdvancedMember: false,
    isSuperMember: false,
    navigationBarHue: 'black'
})

const basicMembershipFunctions = [
    {icon: basicMemberInsuranceProductLibrary, label: '保险产品库'},
    {icon: basicMemberReceiveOrderOpportunities, label: '抢单机会'},
    {icon: basicMemberIdentityVerificationTag, label: '身份认证标签'},
    {icon: basicMemberDailyBenefits, label: '每日福利'},
    {icon: basicMemberDailyReceiveOrderLimit, label: '每日抢单量'}
]
const advancedMembershipFunctions = [
    {icon: advancedMemberInsuranceProductLibrary, label: '保险产品库'},
    {icon: advancedMemberReceiveOrderOpportunities, label: '抢单机会'},
    {icon: advancedMemberReceiveOrderAcceleration, label: '抢单加速'},
    {icon: advancedMemberIdentityVerificationTag, label: '身份认证标签'},
    {icon: advancedMemberDailyBenefits, label: '每日福利'},
    {icon: advancedMemberDailyReceiveOrderLimit, label: '每日抢单量'}
]
const superMembershipFunctions = [
    {icon: superMemberInsuranceProductLibrary, label: '保险产品库'},
    {icon: superMemberReceiveOrderOpportunities, label: '抢单机会'},
    {icon: superMemberReceiveOrderAcceleration, label: '抢单加速'},
    {icon: superMemberConsultationOneOnOnePaid, label: '咨询1V1付费'},
    {icon: superMemberStarAgents, label: '明星代理人'},
    {icon: superMemberNearbyAgents, label: '附近代理人'},
    {icon: superMemberIdentityVerificationTag, label: '身份认证标签'},
    {icon: superMemberExclusiveButler, label: '专属管家'},
    {icon: superMemberDailyBenefits, label: '每日福利'},
    {icon: superMemberDailyReceiveOrderLimit, label: '每日抢单量'}
]

onMounted(async () => {
    Object.assign(membershipStatus, await fetchMembershipStatus())
})
</script>

<template>
    <view :class="['membershipCenter', {
        advancedMember: membershipStatus.isAdvancedMember,
        superMember: membershipStatus.isSuperMember,
    }]">
        <NavigationBar :hue="membershipStatus.navigationBarHue">会员中心</NavigationBar>
        <view class="main">
            <MembershipProfileForMembershipCenter />
            <MembershipCard />
            <MembershipFunctionsForMembershipCenter :membershipFunctions="basicMembershipFunctions" v-if="membershipStatus.isBasicMember" />
            <MembershipFunctionsForMembershipCenter :membershipFunctions="advancedMembershipFunctions" v-if="membershipStatus.isAdvancedMember" />
            <MembershipFunctionsForMembershipCenter :membershipFunctions="superMembershipFunctions" v-if="membershipStatus.isSuperMember" />
            <view class="wrapper">
                <scroll-view class="scrollView" scroll-y>
                    <view class="content">
                        <MembershipPrivilegesForMembershipCenter />
                    </view>
                </scroll-view>
                <view class="footer">
                    <StyledButton class="contactTheCustomerService" size="large" open-type="contact" block>
                        <text class="text">联系客服</text>
                    </StyledButton>
                </view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.membershipCenter {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: url("./basicMemberBackground.png") no-repeat top center / 100%;
}

.membershipCenter.advancedMember {
    background-image: url("./advancedMemberBackground.png");
}

.membershipCenter.superMember {
    background-image: url("./superMemberBackground.png");
    background-size: calc(100% + 4rpx) auto;
}

.main {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    padding-top: 28rpx;
}

.wrapper {
    margin-top: 24rpx;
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
    padding: 30rpx 0;
    height: fit-content;
}

.footer {
    padding: 40rpx 32rpx calc(env(safe-area-inset-bottom) + 40rpx);
    background: #fff;
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
}

.contactTheCustomerService.contactTheCustomerService :deep(button) {
    background: linear-gradient(90deg, #4770B1 0%, #3A629F 100%);
}

.membershipCenter.advancedMember .contactTheCustomerService.contactTheCustomerService :deep(button) {
    background: linear-gradient(90deg, #D9B475 0%, #D9B475 100%);
}

.membershipCenter.superMember .contactTheCustomerService.contactTheCustomerService :deep(button) {
    background: linear-gradient(90deg, #49494D 0%, #36363C 100%);
}

.text {
    color: #fff;
}

.membershipCenter.superMember .text {
    background: linear-gradient(90deg, #F6D9BB 0%, #EFC297 64.26%, #F6D9BB 99%);
    background-clip: text;
    -webkit-text-fill-color: transparent;
}
</style>