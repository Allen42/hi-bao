<script setup lang="ts">
import {computed, onMounted, reactive, ref, watch} from "vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {
    completeProfessionalAccreditationDoc, fetchAgentAccountInformation, fetchAllCompanies, professionalLicenseOcr,
} from "@/services/agent";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {tryToUploadFile, wrapWithThrottleFirst} from "@/services/common";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";
import PopupToast from "@/components/PopupToast/PopupToast.vue";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import CompanySelector from "@/components/AgentSide/CompanySelector/CompanySelector.vue";
import CustomPicker from "@/packages/agent-side/account/components/CustomPicker/CustomPicker.vue";
import MediaChooser from "@/components/MediaChooser/MediaChooser.vue";
import TextInput from "@/components/TextInput/TextInput.vue";

const educationPicker = ref<InstanceType<typeof CustomPicker>>()
const honorsPicker = ref<InstanceType<typeof CustomPicker>>()
const incomePicker = ref<InstanceType<typeof CustomPicker>>()
const popupToast = ref<InstanceType<typeof PopupToast>>()
const companies = reactive<Awaited<ReturnType<typeof fetchAllCompanies>>>([])
const accountInformation = reactive<Partial<Awaited<ReturnType<typeof fetchAgentAccountInformation>>>>({})
const subscriptionTemplates = [
    {label: '资料提交提醒', templateId: 'lhbGLEGXlRMxt-1fXNdqRmRzDbcPI4P8UZH0XELJzD4'},
    {label: '审核结果通知', templateId: 'O8_qBv1OhX0THwfni9yT7wcu2TYyRL9V_Fu_nURkBic'}
] as const
type FormType = Parameters<typeof completeProfessionalAccreditationDoc>[0]
const editStatus = ref('cancel')
const isFirstLoad = ref(true);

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
    workYear: '',
    workYearOption: '',
    jobLevel: '',
    jobLevelOption: '',
    whetherSellCarInsurance: '',
    whetherSellPetInsurance: ''
})

const isFormValid = computed(() => {
    const {jobLevel, workYear, educationBackground, industryHonors, retentionRate, annualIncome} = form
    return [jobLevel, workYear, educationBackground, industryHonors, retentionRate, annualIncome].every(Boolean)
})

const submit = wrapWithErrorMessage(wrapWithThrottleFirst(async () => {
    try {
        const messageText = !isFormValid && !accountInformation.isSubmitted ? '资料提交提醒' : '审核结果通知'
        const templateIds = subscriptionTemplates.filter(item => item.label === messageText).map(item => item.templateId);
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

        await wrapWithLoadingPrompt(completeProfessionalAccreditationDoc)(form);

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
        await uni.redirectTo({url: `/packages/agent-side/account/professional-accreditation-review/index?pageStatus=2`});
    } catch (error) {
        console.error('订阅消息失败:', error);
        await wrapWithLoadingPrompt(completeProfessionalAccreditationDoc)(form);
        await uni.showToast({
            title: '您的资料已提交成功',
            icon: 'none',
            duration: 2000
        });
        await uni.redirectTo({url: `/packages/agent-side/account/professional-accreditation-review/index?pageStatus=2`});
    }
}));

const change = () => {
    editStatus.value = 'edit';
}

const cancel = () => {
    editStatus.value = 'cancel';
}

watch(() => form.professionalLicense, async (newLicenseUrl) => {
    if (isFirstLoad.value) {
        isFirstLoad.value = false;
        return;
    }
    if (newLicenseUrl) {
        try {
            const ocrUrl = await tryToUploadFile(newLicenseUrl)
            form.professionalLicenseCode = await wrapWithLoadingPrompt(professionalLicenseOcr)(ocrUrl);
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

onMounted(wrapWithErrorMessage(async () => {
    companies.push(...await fetchAllCompanies())
    const result = await fetchAgentAccountInformation()
    Object.assign(accountInformation, result)
    Object.assign(form, result.accountInformation)
}))

const isSubmitted = computed(() => accountInformation.isSubmitted)
const isFullySubmitted = computed(() => accountInformation.isFullySubmitted)
const isAuditFail = computed(() => accountInformation.isAuditFail)
const disabled = computed(() => accountInformation.isApproved && editStatus.value === 'cancel')
const isCompleted = computed(() => accountInformation.isCompleted)
const isBeyondTime = computed(() => accountInformation.isBeyondTime)

</script>

<template>
    <view class="professionalAccreditation">
        <NavigationBar hue="black"><view class="title">专业认证<text v-if="accountInformation.isAuditPadding &&
        isSubmitted" class="padding">审核中</text></view></NavigationBar>
        <view :class="['bannerPrompt', {warning: (!isSubmitted || !isFullySubmitted) && !isAuditFail, hasFailed: isAuditFail} ]">
            <text v-if="(!isSubmitted || !isFullySubmitted) && !isAuditFail && !isBeyondTime">请于{{accountInformation.sevenDaysLater}}前补充证明材料并提交，否则将影响您的专业评分</text>
            <text v-if="isAuditFail">审核未通过原因：{{accountInformation.auditFailReason}}</text>
        </view>
        <scroll-view class="main" scroll-y>
            <view class="wrapper">
                <view class="basic" v-if="isSubmitted">
                    <CompanySelector ref="companySelector" :disabled="disabled" v-model="form.employingCompanyName" :options="companies" label="所属公司" title="专业认证" placeholder="请选择" required top/>
                </view>
                <MediaChooser class="workYear" label="从业年限" :disabled="disabled" :required="isSubmitted" :isEmpty="isCompleted && !form.workYear && editStatus !== 'edit'" v-model="form.workYear">
                    <template #value>
                        <view v-if="!isSubmitted" class="hireDate">{{ form.workYearOption }}</view>
                        <input v-else class="hireDate" :disabled="disabled" placeholder="请填写从业年限" type="number" v-model="form.workYearOption" />
                    </template>
                    <view class="tips" v-if="!isCompleted">所在公司内部营销APP个人入司时间截图（可上传多家公司任职信息图片）</view>
                </MediaChooser>
                <MediaChooser class="jobLevel" label="当前职级" :disabled="disabled" :isEmpty="isCompleted && !form.jobLevel && editStatus !== 'edit'" :value="form.jobLevelOption" :required="isSubmitted" v-model="form.jobLevel">
                    <template #value>
                        <view v-if="!isSubmitted" class="rank">{{ form.jobLevelOption }}</view>
                        <input v-else class="rank" :disabled="disabled" placeholder="请输入职级信息" v-model.trim="form.jobLevelOption" />
                    </template>
                    <view class="tips" v-if="!isCompleted">所在公司内部营销APP个人职级信息</view>
                </MediaChooser>
                <MediaChooser v-if="isSubmitted" class="professionalLicense" :disabled="disabled" :isEmpty="isCompleted && !form.professionalLicense && editStatus !== 'edit'" label="从业执照" required v-model="form.professionalLicense" />
                <view class="basic" v-if="isSubmitted">
                    <TextInput label="执业编号" placeholder="请输入" :disabled="disabled" required v-model.trim="form.professionalLicenseCode" />
                </view>
                <MediaChooser class="educationBackground" label="最高学历" :disabled="disabled" :isEmpty="isCompleted && !form.educationBackground && editStatus !== 'edit'" :value="form.educationBackgroundOption" :required="isSubmitted" v-model="form.educationBackground">
                    <template #value>
                        <view v-if="!isSubmitted" class="education">{{ form.educationBackgroundOption }}</view>
                        <CustomPicker v-else ref="educationPicker" :disabled="disabled" required title="最高学历" :options="educationBackgroundOptions" v-model="form.educationBackgroundOption" placeholder="请选择">
                            <template #trigger>
                                <view class="education" @click="educationPicker?.handleShowPicker()">{{ form.educationBackgroundOption }}</view>
                            </template>
                        </CustomPicker>
                    </template>
                    <view class="tips" v-if="!isCompleted">请提前在【学信网】下载并保存《教育部学历证书电子注册备案表》，并确保学历验证码在有效期内</view>
                </MediaChooser>
                <MediaChooser class="industryHonors" label="外部荣誉" :disabled="disabled" :isEmpty="isCompleted && !form.industryHonors && editStatus !== 'edit'" :value="form.industryHonorsOption" :required="isSubmitted" v-model="form.industryHonors">
                    <template #value>
                        <view v-if="!isSubmitted" class="honors">{{ form.industryHonorsOption }}</view>
                        <CustomPicker v-else ref="honorsPicker" :disabled="disabled" required title="外部荣誉" :options="industryHonorsOptions" v-model="form.industryHonorsOption" placeholder="请选择">
                            <template #trigger>
                                <view class="honors" @click="honorsPicker?.handleShowPicker()">{{ form.industryHonorsOption }}</view>
                            </template>
                        </CustomPicker>
                    </template>
                    <view class="tips" v-if="!isCompleted">请提前准备好【外部荣誉电子证书图片或实物证书照片】</view>
                </MediaChooser>
                <MediaChooser class="retentionRate" label="继续率" :disabled="disabled" :isEmpty="isCompleted && !form.retentionRate && editStatus !== 'edit'" :value="form.retentionRateOption" :required="isSubmitted" v-model="form.retentionRate">
                    <template #value>
                        <view v-if="!isSubmitted">{{ form.retentionRateOption }}</view>
                        <input v-else class="retentionRateText" :disabled="disabled" placeholder="继续率" v-model.trim="form.retentionRateOption" />
                    </template>
                    <view class="tips" v-if="!isCompleted">请提前准备好【所在公司内部营销APP个人继续率截图】</view>
                </MediaChooser>
                <MediaChooser class="annualIncome" label="年收入" :disabled="disabled" :isEmpty="isCompleted && !form.annualIncome && editStatus !== 'edit'" :value="form.annualIncomeOption" :required="isSubmitted" v-model="form.annualIncome">
                    <template #value>
                        <view v-if="!isSubmitted">{{ form.annualIncomeOption }}</view>
                        <CustomPicker v-else ref="incomePicker" :disabled="disabled" required title="年收入" :options="annualIncomeOptions" v-model="form.annualIncomeOption" placeholder="请选择">
                            <template #trigger>
                                <view class="income" @click="incomePicker?.handleShowPicker()">{{ form.annualIncomeOption }}</view>
                            </template>
                        </CustomPicker>
                    </template>
                    <view class="tips" v-if="!isCompleted">请提前准备好个税APP【最近一年】【个人所得税纳税凭证】截图</view>
                </MediaChooser>
                <view class="basic" v-if="isSubmitted">
                    <CustomPicker required label="是否销售车险" :disabled="disabled" title="是否销售车险" :options="whetherSellCarInsuranceOptions" v-model="form.whetherSellCarInsurance" placeholder="请选择" />
                </view>
                <view class="basic" v-if="isSubmitted">
                    <CustomPicker required label="是否销售宠物险" :disabled="disabled" title="是否销售宠物险" :options="whetherSellCarInsuranceOptions" v-model="form.whetherSellPetInsurance" placeholder="请选择" />
                </view>
            </view>
        </scroll-view>
        <view class="footer">
            <StyledButton v-if="!isCompleted" class="submit" size="large" type="primary" block @click="submit">提交审核</StyledButton>
            <StyledButton v-if="isCompleted && editStatus === 'cancel'" class="submit" size="large" type="primary" block @click="change">修改认证</StyledButton>
            <view v-if="isCompleted && editStatus === 'edit'" class="edit">
                <StyledButton class="cancel" size="large" block @click="cancel">取消</StyledButton>
                <StyledButton class="editSubmit" size="large" type="primary" block @click="submit">提交审核</StyledButton>
            </view>
        </view>
        <PopupToast ref="popupToast" />
    </view>
</template>

<style scoped>
.professionalAccreditation {
    display: flex;
    flex-direction: column;
    background: #fff;
    height: 100%;
    box-sizing: border-box;
}

.title {
    display: flex;
    align-items: center;
    gap: 8rpx;
}

.padding {
    display: inline-block;
    padding: 4rpx 8rpx;
    color: rgba(6, 20, 37, 0.80);
    text-align: center;
    font-size: 24rpx;
    font-weight: normal;
    line-height: 36rpx;
    border-radius: 12rpx;
    background: rgba(248, 79, 82, 0.30);
}

.bannerPrompt {
    width: 100%;
    display: flex;
    align-items: flex-start;
    column-gap: 12rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}

.hasFailed,
.warning {
    padding: 24rpx;
    box-sizing: border-box;
}

.hasFailed {
    background: #FEE3E3;
}

.hasFailed::before,
.warning::before {
    content: '';
    width: 36rpx;
    height: 36rpx;
    flex-shrink: 0;
}

.hasFailed::before {
    background: url("./noPass.svg") no-repeat center / contain;
}

.warning {
    background: #FDEEDD;
}

.warning::before {
    background: url("./warn.svg") no-repeat center / contain;
}

.basic {
    border-radius: 20rpx;
    background: white;
    padding: 0 24rpx;
    display: flex;
    margin: 0 24rpx;
    overflow: hidden;
}

.basic {
    padding: 0;
    flex-direction: column;
}

.main {
    flex: 1;
    overflow: hidden;
    background: #F6F7FA;
}

.wrapper {
    padding: 24rpx 0;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}

.workYear,
.jobLevel,
.educationBackground,
.industryHonors,
.retentionRate,
.annualIncome,
.professionalLicense{
    margin: 0 24rpx;
}

.tips {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    margin-left: 14rpx;
}

.footer {
    padding: 24rpx 32rpx max(24rpx, env(safe-area-inset-bottom));
    background: white;
    margin-top: auto;
    display: flex;
}

.submit.submit :deep(button) {
    width: 686rpx;
}

.hireDate,
.rank,
.retentionRateText,
.education,
.honors,
.income {
    text-align: right;
    height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}

.edit {
    width: 100%;
    display: flex;
    align-items: center;
    column-gap: 24rpx;
}

.cancel.cancel :deep(button) {
    width: 144rpx;
}

.editSubmit.editSubmit :deep(button) {
    width: 518rpx;
}
</style>