<script setup lang="ts">
import {computed, getCurrentInstance, onMounted, reactive} from "vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {fetchUserSupplementaryInfo, modifySupplementaryInfo} from "@/services/client";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import WithOrWithoutPicker from "@/packages/client-side/account/components/WithOrWithoutPicker/WithOrWithoutPicker.vue";
import AmountRangePicker from "@/packages/client-side/account/components/AmountRangePicker/AmountRangePicker.vue";
import TextInputWithDescription from "@/packages/client-side/account/components/TextInputWithDescription/TextInputWithDescription.vue";

const form = reactive<Parameters<typeof modifySupplementaryInfo>[0]>({
    annualIncome: '',
    socialSecurity: '',
    commercialMedicalInsurance: '',
    overSeaMedicalInsurance: '',
    monthlyBasicLivingExpenses: '',
    expectedParentalSupportCosts: '',
    expectedChildEducationCosts: '',
    annualChildEducationCosts: '',
    annualRetirementSavings: '',
    householdDebt: '',
    expectedMonthlyAmount: '',
    totalAmountOfAnnuity: ''
})

const instance = getCurrentInstance()?.proxy as any as {getOpenerEventChannel(): UniNamespace.EventChannel}
const eventChannel = instance.getOpenerEventChannel()

const submit = wrapWithErrorMessage(async () => {
    await wrapWithLoadingPrompt(modifySupplementaryInfo)(form)
    await uni.showToast({title: '保存成功', mask: true})
    eventChannel.emit('showPopupAddPolicy')
    await uni.navigateBack()
})

const isFormValid = computed(() => Object.values(form).every(Boolean))

onMounted(wrapWithErrorMessage(async () => {
    Object.assign(form, await fetchUserSupplementaryInfo())
}))
</script>

<template>
    <view class="supplementaryInfo">
        <NavigationBar>补充资料</NavigationBar>
        <scroll-view class="scrollView" scroll-y>
            <view class="wrapper">
                <view class="main">
                    <AmountRangePicker label="年收入" v-model="form.annualIncome"/>
                    <WithOrWithoutPicker class="socialSecurity" label="社保" v-model="form.socialSecurity" />
                    <WithOrWithoutPicker class="commercialMedicalInsurance" label="商业医疗保险(百万医疗)" tip="*不包含各地惠民保" v-model="form.commercialMedicalInsurance" />
                    <WithOrWithoutPicker class="overSeaMedicalInsurance" label="海外医疗" v-model="form.overSeaMedicalInsurance" />
                    <AmountRangePicker label="每月基本生活指出" v-model="form.monthlyBasicLivingExpenses" fields="thousandUnit"/>
                    <AmountRangePicker label="预期子女教育费用" description="*所有子女抚养至大学毕业的开支" v-model="form.expectedChildEducationCosts"/>
                    <AmountRangePicker label="预期父母抚养费" v-model="form.expectedParentalSupportCosts"/>
                    <AmountRangePicker label="教育金需求" description="*预计每年给子女准备的教育金" v-model="form.annualChildEducationCosts"/>
                    <AmountRangePicker label="养老金需求" description="*预计每年在社保外需要的养老金准备" v-model="form.annualRetirementSavings"/>
                    <AmountRangePicker label="家庭负债" v-model="form.householdDebt"/>
                    <TextInputWithDescription class="totalAmountOfAnnuity" label="年金保障总金额" v-model="form.totalAmountOfAnnuity" type="number" description="*填写已购买的年金保证总金额" placeholder="请输入" suffix="元" />
                    <TextInputWithDescription label="期望月领取金额" v-model="form.expectedMonthlyAmount" type="number" description="*填写65岁后期望每月的领取金额" placeholder="请输入" suffix="元" />
                </view>
                <view class="tip">所有提交的信息将会妥善保存，敬请放心</view>
            </view>
        </scroll-view>
        <view class="footer">
            <StyledButton block size="large" type="primary"  @click="submit" :disabled="!isFormValid">保存</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.supplementaryInfo {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.scrollView {
    flex: 1;
    overflow: hidden;
    background-color: #F6F7FA;
}

.wrapper {
    padding: 24rpx 0 75rpx 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
}

.main {
    border-radius: 20rpx;
    background-color: #fff;
    display: flex;
    flex-direction: column;
    margin: 0 24rpx;
}

.socialSecurity,
.commercialMedicalInsurance,
.overSeaMedicalInsurance,
.totalAmountOfAnnuity {
    position: relative;
}

.socialSecurity::after,
.commercialMedicalInsurance::after,
.overSeaMedicalInsurance::after,
.totalAmountOfAnnuity::after {
    content: '';
    display: block;
    position: absolute;
    left: 24rpx;
    right: 24rpx;
    bottom: 0;
    height: 1rpx;
    background-color: rgba(6, 26, 37, 0.10);
}

.tip {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    margin: 0 24rpx;
    display: flex;
    align-items: center;
    column-gap: 6rpx;
}

.tip::before {
    content: '';
    display: inline-block;
    width: 24rpx;
    height: 36rpx;
    background: url("./tip.svg") no-repeat center / contain;
}

.footer {
    margin-top: auto;
    padding: 24rpx 32rpx calc(env(safe-area-inset-bottom) + 24rpx);
    background-color: #fff;
}
</style>
