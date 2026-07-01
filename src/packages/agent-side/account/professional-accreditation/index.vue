<script setup lang="ts">
import {computed, onMounted, reactive, ref, watch, onUnmounted} from "vue";
import {
  appealCertificationResult,
  completeProfessionalAccreditationBase,
  fetchAgentAccountInformation, fetchAllCompanies,
  professionalLicenseOcr
} from "@/services/agent";
import { tryToUploadFile } from '@/services/common'
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import TextInput from "@/components/TextInput/TextInput.vue";
import MediaChooser from "@/components/MediaChooser/MediaChooser.vue";
import CustomPicker from "@/packages/agent-side/account/components/CustomPicker/CustomPicker.vue";
import CompanySelector from "@/components/AgentSide/CompanySelector/CompanySelector.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import PopupToast from "@/components/PopupToast/PopupToast.vue";
import {wrapWithThrottleFirst} from "@/services/common";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";

const companies = reactive<Awaited<ReturnType<typeof fetchAllCompanies>>>([])
const companySelector = ref<InstanceType<typeof CompanySelector>>()
type FormType = Parameters<typeof completeProfessionalAccreditationBase>[0]
const accountInformation = reactive<Partial<Awaited<ReturnType<typeof fetchAgentAccountInformation>>>>({})
const popupToast = ref<InstanceType<typeof PopupToast>>()
const showProfessionalLicenseCode = ref(false)

const subscriptionTemplates = [
  {label: '资料提交提醒', templateId: 'lhbGLEGXlRMxt-1fXNdqRmRzDbcPI4P8UZH0XELJzD4'},
  {label: '审核结果通知', templateId: 'O8_qBv1OhX0THwfni9yT7wcu2TYyRL9V_Fu_nURkBic'}
] as const

const submitText = computed(() => {
    if(accountInformation.isAuditPadding) return '请等待审核结果'
    if(accountInformation.isRenewable) return '更新并提交'
    return  '提交'
})

const educationBackgroundOptions = [
    {label: '高中及以下', value: '高中及以下'},
    {label: '大专', value: '大专'},
    {label: '本科', value: '本科'},
    {label: '硕士及以上', value: '硕士及以上'}
]

const industryHonorsOptions = [
    {label: '无', value: '无'},
    {label: '仅IDA', value: '仅IDA'},
    {label: '仅MDRT', value: '仅MDRT'},
    {label: 'IDA和MDRT', value: 'IDA和MDRT'}
]

const annualIncomeOptions = [
    {label: '6万以下', value: '6万以下'},
    {label: '6万-12万', value: '6万-12万'},
    {label: '12万-24万', value: '12万-24万'},
    {label: '24万-50万', value: '24万-50万'},
    {label: '50万以上', value: '50万以上'},
]

const whetherSellCarInsuranceOptions = [{label: "是", value: "是"}, {label: "否", value: "否"},]

const form = reactive<FormType>({
    employingCompanyName: '',
    workYear: '',
    currentRank: '',
    professionalLicense: '',
    professionalLicenseCode: '',
    industryHonors: [],
    industryHonorsOption: '',
    specialQualifications: [],
    educationBackground: '',
    educationBackgroundOption: '',
    retentionRate: '',
    retentionRateOption: '',
    annualIncome: '',
    annualIncomeOption: '',
    whetherSellCarInsurance: '',
    whetherSellPetInsurance: ''
})

watch(() => form.professionalLicense, async (newLicenseUrl) => {
  if (newLicenseUrl) {
    try {
      const ocrUrl = await tryToUploadFile(newLicenseUrl)
      form.professionalLicenseCode = await wrapWithLoadingPrompt(professionalLicenseOcr)(ocrUrl);
      showProfessionalLicenseCode.value = true
    } catch (error) {
      console.error('OCR failed:', error);
      await uni.showToast({
        title: '执照识别失败，请重新上传',
        icon: 'none',
        duration: 2000
      });
    }
  }
});

const isFormValid = computed(() => {
    const {employingCompanyName, workYear, currentRank, professionalLicense, educationBackgroundOption, industryHonorsOption, retentionRateOption, annualIncomeOption, whetherSellCarInsurance, whetherSellPetInsurance, professionalLicenseCode} = form
    return [employingCompanyName, workYear, currentRank, professionalLicense, educationBackgroundOption, industryHonorsOption, retentionRateOption, annualIncomeOption, whetherSellCarInsurance, whetherSellPetInsurance, professionalLicenseCode].every(Boolean)
})

const submit = wrapWithErrorMessage(wrapWithThrottleFirst(async () => {
  try {
    const templateIds = subscriptionTemplates.map(item => item.templateId);
    const result = await wrapWithAuthorizationPrompt(async () =>
        new Promise<UniApp.RequestSubscribeMessageSuccessCallbackResult>((resolve, reject) =>
            uni.requestSubscribeMessage({
              tmplIds: templateIds,
              success: resolve,
              fail: reject
            })
        )
    )();

    const mapOfTemplateIdResult = result as UniApp.RequestSubscribeMessageSuccessCallbackResult & {
      [key in (typeof subscriptionTemplates)[number]['templateId']]: 'accept' | 'reject' | 'ban'
    };

    await wrapWithLoadingPrompt(completeProfessionalAccreditationBase)(form);

    const hasAccepted = subscriptionTemplates.some(
        item => mapOfTemplateIdResult[item.templateId] === 'accept'
    );

    if (hasAccepted) {
      await popupToast.value?.show({
        title: '提交成功!',
        icon: 'success',
        duration: 2000
      });
    } else {
      await uni.showToast({
        title: '您的资料已提交成功\n请留意系统消息',
        icon: 'none',
        duration: 2000
      });
    }
    await uni.redirectTo({url: `/packages/agent-side/account/professional-accreditation-review/index?pageStatus=1`});
  } catch (error) {
    console.error('订阅消息失败:', error);
    await wrapWithLoadingPrompt(completeProfessionalAccreditationBase)(form);
    await uni.showToast({
      title: '您的资料已提交成功',
      icon: 'none',
      duration: 2000
    });
    await uni.redirectTo({url: `/packages/agent-side/account/professional-accreditation-review/index?pageStatus=1`});
  }
}));


const appeal = wrapWithErrorMessage(async () => {
    await appealCertificationResult()
    await popupToast.value?.show({title: '您已发起申诉，请耐心等待二次审核。', icon: 'success', duration: 2000})
    await uni.switchTab({url: import.meta.env.VITE_APPLICATION_HOME_PAGE_PATH})
})

onMounted(wrapWithErrorMessage(async () => {
  companies.push(...await fetchAllCompanies())
}))
onMounted(wrapWithErrorMessage(async () => {
    const result = await fetchAgentAccountInformation()
    Object.assign(accountInformation, result)
    Object.assign(form, result.accountInformation)
}))

const showSubmitButton = ref(true)

onMounted(() => {
    uni.$on('pickerVisible', (visible: boolean) => {
        showSubmitButton.value = !visible
    })
})

onUnmounted(() => {
    uni.$off('pickerVisible')
})
</script>

<template>
    <view class="professionalAccreditation">
        <scroll-view class="main" scroll-y>
            <view class="wrapper">
                <view class="accreditationResult" v-if="accountInformation.isAuditFail">
                    <view class="resultTitle">审核未通过</view>
                    <view class="failReason">{{accountInformation.auditFailReason}}</view>
                    <view class="appeal">
                        <StyledButton size="small" type="default" @click="appeal">申诉</StyledButton>
                    </view>
                </view>
                <view class="basic">
                    <CompanySelector ref="companySelector" v-model="form.employingCompanyName" :options="companies" label="所属公司" title="专业认证" placeholder="请选择" required/>
                    <TextInput class="hireDate" label="从业年限" placeholder="请填写从业年限" type="number" required v-model="form.workYear" />
                    <TextInput label="当前职级" placeholder="请输入职级信息" required v-model.trim="form.currentRank" />
                </view>
                <MediaChooser class="professionalLicense" label="从业执照" required v-model="form.professionalLicense" />
                <view class="basic" v-if="showProfessionalLicenseCode">
                    <TextInput label="执业编号" placeholder="请输入" required v-model.trim="form.professionalLicenseCode" />
                </view>
                <view class="basic">
                    <CustomPicker required label="最高学历"  title="最高学历" :options="educationBackgroundOptions" v-model="form.educationBackgroundOption" placeholder="请选择" />
                </view>
                <view class="basic">
                    <CustomPicker required label="外部荣誉"  title="外部荣誉" :options="industryHonorsOptions" v-model="form.industryHonorsOption" placeholder="请选择" />
                </view>
                <view class="basic">
                  <TextInput label="继续率" placeholder="请输入继续率" required v-model.trim="form.retentionRateOption" />
                </view>
                <view class="basic">
                    <CustomPicker required label="年收入"  title="年收入" :options="annualIncomeOptions" v-model="form.annualIncomeOption" placeholder="请选择" />
                </view>
                <view class="basic">
                    <CustomPicker required label="是否销售车险"  title="是否销售车险" :options="whetherSellCarInsuranceOptions" v-model="form.whetherSellCarInsurance" placeholder="请选择" />
                </view>
                <view class="basic">
                    <CustomPicker required label="是否销售宠物险"  title="是否销售宠物险" :options="whetherSellCarInsuranceOptions" v-model="form.whetherSellPetInsurance" placeholder="请选择" />
                </view>
            </view>
        </scroll-view>
        <view class="footer" v-show="showSubmitButton">
            <StyledButton class="submit" size="large" type="primary" block :disabled="!isFormValid || accountInformation.isAuditPadding" @click="submit">
                {{ submitText }}
            </StyledButton>
        </view>
        <PopupToast ref="popupToast" />
    </view>
</template>

<style scoped>
.professionalAccreditation {
    display: flex;
    flex-direction: column;
    background: #F6F7FA;
    height: 100%;
    box-sizing: border-box;
}

.main {
    flex: 1;
    overflow: hidden;
}

.wrapper {
    padding: 24rpx 0;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}

.accreditationResult {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 0 24rpx;
}

.resultTitle {
    color: #d60609;
    font-size: 32rpx;
    line-height: 48rpx;
}

.failReason {
    color: #666666;
    font-size: 28rpx;
    line-height: 44rpx;
}

.appeal {
    display: flex;
    justify-content: flex-end;
}

.professionalLicense {
    margin: 0 24rpx;
}

.basic {
    border-radius: 20rpx;
    background: white;
    padding: 0 24rpx;
    display: flex;
    margin: 0 24rpx;
}

.basic {
    padding: 0;
    flex-direction: column;
}

.hireDate {
    display: block;
    position: relative;
}

.hireDate::before {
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

.footer {
    padding: 24rpx 32rpx max(24rpx, env(safe-area-inset-bottom));
    background: white;
    margin-top: auto;
}
</style>
