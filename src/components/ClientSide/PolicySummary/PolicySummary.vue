<script setup lang="ts">
import qs from 'qs'
import type {fetchPolicyDetail} from "@/services/client";

const props = defineProps<{
    policy: Partial<Pick<Awaited<ReturnType<typeof fetchPolicyDetail>>, 'policyNumber' | 'insuranceType' | 'productName' |
        'sumInsured' | 'premium' | 'paymentMethod' | 'effectiveDate' | 'theInsured' | 'policyId' |
        'isHealthInsuranceInMedical' | 'isHealthInsuranceInSeriousIllness' | 'isAnnuityInsurance' |
        'isLifeInsurance' | 'isLifeInsuranceInBoth' | 'isEntrustedManagementService' | 'isAccidentInsurance' | 'deadlineText'>>
}>()

const emit = defineEmits<{
    modifyComplete: []
}>()

const toModifyPolicy = async () => {
    const {eventChannel} = await uni.navigateTo({url: `/packages/client-side/order/add-policy/index?${qs.stringify({policyId: props.policy.policyId})}`})
    eventChannel.once('modifyComplete', () => emit('modifyComplete'))
}
</script>

<template>
    <view :class="['policySummary', {
        healthInsuranceInMedical: policy.isHealthInsuranceInMedical,
        healthInsuranceInSeriousIllness: policy.isHealthInsuranceInSeriousIllness,
        annuityInsurance: policy.isAnnuityInsurance,
        lifeInsurance: policy.isLifeInsurance,
        lifeInsuranceInBoth: policy.isLifeInsuranceInBoth,
        entrustedManagementService: policy.isEntrustedManagementService,
        accidentInsurance: policy.isAccidentInsurance,
    }]">
        <view class="header">
            <text class="policyNumber">保单号: <text class="value">{{policy.policyNumber}}</text></text>
            <text class="insuranceType">{{policy.insuranceType}}</text>
        </view>
        <text class="productName">{{policy.productName}}</text>
        <text class="sumInsured">保额：<text class="value">{{policy.sumInsured}}</text></text>
        <text class="premiumAndPaymentMethod">
            <text>金额：</text>
            <text class="premium">{{policy.premium}}</text>
            <text class="symbol">元</text>
            <text class="paymentMethod">{{policy.paymentMethod}}</text>
        </text>
        <view class="footer">
            <text class="endTime">{{policy.deadlineText}}</text>
            <button class="modify" @click="toModifyPolicy">编辑</button>
        </view>
    </view>
</template>

<style scoped>
.policySummary {
    padding: 24rpx;
    border-radius: 20rpx;
    background-color: #fff;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
    box-shadow: 0 4rpx 8rpx 0 rgba(0, 0, 0, 0.02);
}
.header {
    display: flex;
    justify-content: space-between;
}
.policyNumber {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
.policyNumber .value {
    color: rgba(6, 20, 37, 0.80);
}
.insuranceType {
    color: #F4992E;
    font-size: 24rpx;
    line-height: 36rpx;
    padding: 0 12rpx;
    background-color: #F9EDD7;
    border-radius: 12rpx;
}
.policySummary.healthInsuranceInMedical .insuranceType {
    color: #32A0EF;
    background-color: #DDF1FF;
}
.policySummary.healthInsuranceInSeriousIllness .insuranceType {
    color: #3267EF;
    background-color: #DDE9FF;
}
.policySummary.annuityInsurance .insuranceType {
    color: #F4992E;
    background-color: #F9EDD7;
}
.policySummary.lifeInsurance .insuranceType {
    color: #774EEB;
    background-color: #EBE4FF;
}
.policySummary.lifeInsuranceInBoth .insuranceType {
    color: #DE4EEB;
    background-color: #EEE4FF;
}
.policySummary.entrustedManagementService .insuranceType {
    color: #00C1CD;
    background-color: #D7F5F9;
}
.policySummary.accidentInsurance .insuranceType {
    color: #03CB77;
    background-color: #D7F9E7;
}
.productName {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}
.sumInsured,
.premiumAndPaymentMethod {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    display: flex;
    align-items: center;
}
.sumInsured .value {
    color: rgba(6, 20, 37, 0.60);
}
.premium,
.paymentMethod {
    color: rgba(6, 24, 37, 0.60);
}
.paymentMethod {
    margin-left: 8rpx;
}
.premiumAndPaymentMethod .symbol {
    font-size: 28rpx;
    line-height: 44rpx;
}
.footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.endTime {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
.modify {
    display: flex;
    align-items: center;
    height: 52rpx;
    padding: 0 16rpx;
    column-gap: 4rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
    background-color: rgba(157, 185, 201, 0.15);
    border-radius: 12rpx;
}
.modify::before {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: url("./modify.svg") no-repeat center / contain;
}
</style>
