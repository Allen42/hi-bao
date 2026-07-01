<script setup lang="ts">
import type {fetchPoliciesInfoFilterByRelation} from "@/services/client";
import qs from 'qs'

const props = defineProps<{
    policy: Awaited<ReturnType<typeof fetchPoliciesInfoFilterByRelation>>[number]['policies'][number]
}>()

const emit = defineEmits<{
    modifyPolicyContent: []
}>()

const toPolicyDetail = async () => {
    const {eventChannel} = await uni.navigateTo({url: `/packages/client-side/order/policy-detail/index?${qs.stringify({policyId: props.policy.policyId})}`})
    eventChannel.once('deletePolicy', () => emit('modifyPolicyContent'))
    eventChannel.once('modifyPolicy', () => emit('modifyPolicyContent'))
    eventChannel.once('modifyTheInsured', () => emit('modifyPolicyContent'))
}
</script>

<template>
    <view :class="['policyItem',{
        healthInsuranceInMedical: policy.isHealthInsuranceInMedical,
        healthInsuranceInSeriousIllness: policy.isHealthInsuranceInSeriousIllness,
        annuityInsurance: policy.isAnnuityInsurance,
        lifeInsurance: policy.isLifeInsurance,
        lifeInsuranceInBoth: policy.isLifeInsuranceInBoth,
        entrustedManagementService: policy.isEntrustedManagementService,
        accidentInsurance: policy.isAccidentInsurance,
    }]" @click="toPolicyDetail">
        <view class="header">
            <text class="insuranceType">{{policy.insuranceType}}</text>
            <view class="relation">
                <text class="value">{{policy.relation}}</text>的保单
            </view>
        </view>
        <view class="main">
            <view class="productName">{{policy.productName}}</view>
            <view class="sumInsured">保额：<text class="value">{{policy.sumInsured}}</text></view>
        </view>
        <view class="footer"></view>
    </view>
</template>

<style scoped>
.policyItem {
    padding: 24rpx;
    margin: 0 24rpx;
    border-radius: 20rpx;
    background-color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
}
.header {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.insuranceType {
    font-size: 24rpx;
    line-height: 36rpx;
    padding: 0 12rpx;
    border-radius: 12rpx;
}
.policyItem.healthInsuranceInMedical .insuranceType {
    color: #32A0EF;
    background-color: #DDF1FF;
}
.policyItem.healthInsuranceInSeriousIllness .insuranceType {
    color: #3267EF;
    background-color: #DDE9FF;
}
.policyItem.annuityInsurance .insuranceType {
    color: #F4992E;
    background-color: #F9EDD7;
}
.policyItem.lifeInsurance .insuranceType {
    color: #774EEB;
    background-color: #EBE4FF;
}
.policyItem.lifeInsuranceInBoth .insuranceType {
    color: #DE4EEB;
    background-color: #EEE4FF;
}
.policyItem.entrustedManagementService .insuranceType {
    color: #00C1CD;
    background-color: #D7F5F9;
}
.policyItem.accidentInsurance .insuranceType {
    color: #03CB77;
    background-color: #D7F9E7;
}
.relation {
    font-size: 24rpx;
    color: rgba(6, 20, 37, 0.60);
    line-height: 36rpx;
}
.relation .value {
    color: #1C8AD9;
}
.main {
    width: 100%;
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
    margin-top: 16rpx;
}
.productName {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}
.sumInsured {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}
.sumInsured .value {
    color: rgba(6, 20, 37, 0.60);
}
.footer {
    width: 100%;
    display: flex;
    justify-content: space-between;
}
</style>
