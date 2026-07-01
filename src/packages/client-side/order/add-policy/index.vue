<script setup lang="ts">
import {computed, getCurrentInstance, onMounted, reactive, ref} from "vue";
import TextInput from "@/components/TextInput/TextInput.vue";
import {addPolicy, fetchPolicyDetailInEdit, fetchPolicyFileRecognitionResults, modifyPolicy} from "@/services/client";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import NormalPicker from "@/components/NormalPicker/NormalPicker.vue";
import DeadlinePicker from "@/packages/client-side/order/components/DeadlinePicker/DeadlinePicker.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import InsuranceProductInfoSummary from "@/packages/client-side/order/components/InsuranceProductInfoSummary/InsuranceProductInfoSummary.vue";
import EffectiveDatePicker from "@/packages/client-side/order/components/EffectiveDatePicker/EffectiveDatePicker.vue";
import PolicyFileOrPhoto from "@/packages/client-side/order/components/PolicyFileOrPhoto/PolicyFileOrPhoto.vue";
import PolicyFileAndPhotoUpload
    from "@/packages/client-side/order/components/PolicyFileAndPhotoUpload/PolicyFileAndPhotoUpload.vue";
import {getModifiedProperties} from "@/services/common";

const props = defineProps<{
    policyId: string | null
    policyFilePath: string | null
}>()
const instance = getCurrentInstance()?.proxy as any as {getOpenerEventChannel(): UniNamespace.EventChannel}
const eventChannel = instance.getOpenerEventChannel()

const originFormData = {} as Parameters<typeof addPolicy>[0]
const form = reactive<Parameters<typeof addPolicy>[0]>({
    insuranceType: '',
    theInsured: '',
    relation: '',
    productName: '',
    identityCard: '',
    insuranceCompany: '',
    paymentMethod: '',
    paymentDuration: '',
    premium: '',
    sumInsured: '',
    effectiveDate: '',
    deadline: '',
    policyNumber: '',
    remarks: '',
    documentAndPhoto: []
})
const policyFileOrPhotoUrl = ref('')
const isFormValid = computed(() => {
    const {theInsured, relation, insuranceCompany, productName, insuranceType, premium, sumInsured} = form
    return [theInsured, relation, insuranceCompany, productName, insuranceType, premium, sumInsured].every(Boolean)
})
const mode = ref<'添加保单' | '修改保单'>('添加保单')
const relations = ['自己', '伴侣', '孩子', '父母', '其他']
const paymentMethods = ['趸交', '1年', '3年', '5年', '10年', '20年', '30年']

const indexOfRelation = computed({
    get: () => relations.indexOf(form.relation),
    set: (index) => form.relation = relations[index]
})
const indexOfPaymentMethods = computed({
    get: () => paymentMethods.indexOf(form.paymentMethod),
    set: (index) => form.paymentMethod = paymentMethods[index]
})
const onSubmit = wrapWithErrorMessage(async () => {
    if(mode.value === '添加保单'){
        await wrapWithLoadingPrompt(addPolicy)(form)
        await uni.showToast({title: '添加成功', mask: true})
        await uni.switchTab({url: import.meta.env.VITE_APPLICATION_HOME_PAGE_PATH})
    } else if(mode.value === '修改保单') {
        const policyInfo = getModifiedProperties(form, originFormData)
        await wrapWithLoadingPrompt(modifyPolicy)({...policyInfo, id: props?.policyId!})
        await uni.showToast({title: '修改成功', mask: true})
        await uni.navigateBack()
        eventChannel.emit('modifyComplete')
    }
})

const onReUpload = (policy: Awaited<ReturnType<typeof fetchPolicyFileRecognitionResults>>) => {
    Object.assign(form, policy)
}

onMounted(wrapWithLoadingPrompt(wrapWithErrorMessage(async () => {
    const policyId = props?.policyId
    const policyFilePath = props?.policyFilePath
    if(policyId) {
        mode.value = '修改保单'
        const policyDetail = await fetchPolicyDetailInEdit({policyId: policyId})
        Object.assign(originFormData, policyDetail)
        Object.assign(form, policyDetail)
    } else if (policyFilePath) {
        policyFileOrPhotoUrl.value = policyFilePath
        Object.assign(form, await fetchPolicyFileRecognitionResults(policyFilePath))
    }
})))
</script>

<template>
    <view class="addPolicy">
        <NavigationBar>{{ mode }}</NavigationBar>
        <view class="main">
            <PolicyFileOrPhoto v-model="policyFileOrPhotoUrl" @reUpload="onReUpload"/>
            <view class="policyInfo">
                <text class="infoTitle">保单信息</text>
                <view class="content">
                    <view class="theInsured">
                        <view class="theInsuredTitle">被保人</view>
                        <TextInput class="underline" v-model="form.theInsured" label="被保人" required />
                        <NormalPicker class="underline" :range="relations" v-model="indexOfRelation" label="关系" required />
                        <TextInput v-model="form.identityCard" label="身份证" type="idcard"/>
                    </view>
                    <view class="policy">
                        <view class="policyTitle">保单</view>
                        <InsuranceProductInfoSummary
                            v-model:insuranceCompany="form.insuranceCompany"
                            v-model:productName="form.productName"
                            v-model:insuranceType="form.insuranceType"
                        />
                        <NormalPicker class="underline" placeholder="选择缴费方式" :range="paymentMethods" v-model="indexOfPaymentMethods" label="缴费方式" />
                        <TextInput class="underline" placeholder="0" v-model="form.paymentDuration" label="缴费时长" suffix="年" type="number" />
                        <TextInput class="underline" placeholder="¥0.00" v-model="form.premium" label="保费" required suffix="元" type="number"/>
                        <TextInput class="underline" placeholder="¥0.00" v-model="form.sumInsured" label="保额" required suffix="元" type="number"/>
                        <EffectiveDatePicker v-model="form.effectiveDate" :end="form.deadline"/>
                        <DeadlinePicker v-model="form.deadline" :start="form.effectiveDate" />
                    </view>
                    <view class="otherInfo">
                        <view class="otherInfoTitle">其他信息</view>
                        <TextInput class="underline" v-model="form.policyNumber" label="保单号" type="number"/>
                        <view class="remarks underline">
                            <label class="remarksTitle">个人备注</label>
                            <textarea class="remarksTextarea" placeholder-class="remarksPlaceholder" placeholder="请输入个人备注信息..." v-model="form.remarks" />
                        </view>
                        <PolicyFileAndPhotoUpload v-model="form.documentAndPhoto" />
                    </view>
                </view>
            </view>
        </view>
        <view class="footer">
            <StyledButton class="onSubmit" block type="primary" size="large" :disabled="!isFormValid" @click="onSubmit">
                {{ mode }}
            </StyledButton>
        </view>
    </view>
</template>

<style scoped>
.addPolicy {
    width: 100%;
    height: 100vh;
    display: flex;
    flex-direction: column;
}
.main {
    flex: 1;
    background-color: #F6F7FA;
    overflow-y: auto;
    padding: 30rpx;
    box-sizing: border-box;
    row-gap: 30rpx;
}

.infoTitle{
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}
.policyInfo{
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
}
.content {
    display: flex;
    flex-direction: column;
    row-gap: 30rpx;
}
.theInsured,
.policy,
.otherInfo{
    border-radius: 20rpx;
    overflow: hidden;
    background: white;
}
.theInsuredTitle,
.policyTitle,
.otherInfoTitle {
    display: flex;
    align-items: center;
    padding: 32rpx 0 12rpx 0;
    color: #061225;
    font-size: 32rpx;
}
.theInsuredTitle::before,
.policyTitle::before,
.otherInfoTitle::before {
    content: '';
    width: 10rpx;
    height: 38rpx;
    margin-right: 24rpx;
    background-color: #06C6D6;
    border-radius: 0 8rpx 8rpx 0;
}
.underline {
    position: relative;
}
.underline:after {
    content: '';
    position: absolute;
    left: 24rpx;
    right: 24rpx;
    bottom: 0;
    z-index: 1;
    height: 1rpx;
    background: rgba(6, 26, 37, 0.10);
}
.policy,
.theInsured,
.otherInfo {
    display: flex;
    flex-direction: column;
}
.remarks{
    padding: 30rpx 24rpx;
    box-sizing: border-box;
}
.remarksTitle{
    display: block;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    margin-bottom: 16rpx;
}
.remarksTextarea {
    display: block;
    width: 100%;
    height: 160rpx;
    font-size: 32rpx;
}
:deep(.remarksPlaceholder) {
    color: rgba(6, 26, 37, 0.20);
}
.footer {
    padding: 24rpx 32rpx calc(env(safe-area-inset-bottom) + 24rpx) 32rpx;
}
.onSubmit {
    display: block;
}
</style>
