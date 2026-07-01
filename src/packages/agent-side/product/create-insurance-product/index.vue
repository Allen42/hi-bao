<script setup lang="ts">
import {
    createInsuranceProduct,
    fetchAgentAccountInformation,
    fetchProductInfo,
    updateInsuranceProduct
} from "@/services/agent";
import {computed, getCurrentInstance, reactive, ref, watch} from "vue";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import template from './template.txt?raw'
import NormalPicker from "@/components/NormalPicker/NormalPicker.vue";
import MediaChooser from "@/components/MediaChooser/MediaChooser.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import PositiveNegativePicker from "@/components/PositiveNegativePicker/PositiveNegativePicker.vue";
import StyledTextarea from "@/components/StyledTextarea/StyledTextarea.vue";
import ProductAssociationSelection
    from "@/packages/agent-side/product/components/ProductAssociationSelection/ProductAssociationSelection.vue";
import CompanySelector from "@/components/AgentSide/CompanySelector/CompanySelector.vue";
import { onLoad } from '@dcloudio/uni-app'

const instance = getCurrentInstance()?.proxy as any as {getOpenerEventChannel(): UniNamespace.EventChannel}
const eventChannel = instance.getOpenerEventChannel()

const productId = ref<string>('')
const information = ref<any>()
const isAccountLoaded = ref(false)

onLoad(async (options) => {
    if (options?.productId) {
        productId.value = options?.productId
        await fetchProductDetailInfo()
    }
    const { accountInformation } = await fetchAgentAccountInformation()
    information.value = accountInformation
    isAccountLoaded.value = true
})

const defaultForm = {
    insuranceCompanyName: '',
    productName: '',
    insuranceLiability: '',
    terms: '',
    riskAdvisory: '',
    insuranceProductType: '人寿保险-定期寿险' as const,
    productPicture: [],
    productPrice: 1,
    isFreeInsurance: undefined
}
const form = reactive<Parameters<typeof createInsuranceProduct>[0]>(defaultForm)

const isEditMode = computed(() => !!productId.value)

const isIntermediary = computed(() => {
    return information.value?.isIntermediary === true;
})

const shouldDisableCompanySelector = computed(() => {
    return !isIntermediary.value && !isEditMode.value;
});

watch(() => [isAccountLoaded.value, information.value, isEditMode.value], () => {
    if (isEditMode.value) {
        return;
    }

    if (isAccountLoaded.value && information.value && !isIntermediary.value) {
        const employingCompanyName = information.value.employingCompanyName;
        if (employingCompanyName) {
            form.insuranceCompanyName = employingCompanyName;
        }
    }
}, { immediate: true });

const fetchProductDetailInfo = async () => {
    if (!productId.value) return

    try {
        const detail = await fetchProductInfo(productId.value)
        form.insuranceCompanyName = detail.insuranceCompanyName || ''
        await new Promise(resolve => setTimeout(resolve, 100))
        Object.assign(form, {
            insuranceCompanyName: detail.insuranceCompanyName,
            productName: detail.productName,
            insuranceLiability: detail.insuranceLiability,
            terms: detail.terms,
            riskAdvisory: detail.riskAdvisory,
            insuranceProductType: detail.insuranceProductType,
            productPicture: detail.productPicture || [],
            productPrice: detail.productPrice || 1,
            isFreeInsurance: detail.isFreeInsurance
        })
    } catch (error) {
        console.error('获取产品详情失败:', error)
        await uni.showToast({title: '获取产品信息失败', icon: 'none'})
    }
}

const isFormValid = computed(() => {
    const optionalFields = ['productPicture', 'terms', 'riskAdvisory']
    return Object.entries(form).every((item) => {
        const [key, value] = item as [keyof typeof defaultForm, typeof item[1]]
        if (key === 'isFreeInsurance') {
            return value !== undefined
        }
        if (optionalFields.includes(key)) {
            return true
        }
        return Boolean(value)
    })
})

const chooseTerms = wrapWithErrorMessage(async () => {
    const {tempFiles: [{path, name}]} = await new Promise<UniApp.ChooseMessageFileSuccessCallbackResult>((resolve, reject) => uni.chooseMessageFile({count: 1, success: resolve, fail: reject}))
    if (!name.toLowerCase().endsWith('.pdf')) throw new Error('请选择PDF文件')
    form.terms = path
})

const copy = async () => {
    await uni.setClipboardData({data: template})
}

const submit = wrapWithErrorMessage(async () => {
    if (isEditMode.value) {
        await wrapWithLoadingPrompt(updateInsuranceProduct)({
            ...form,
            id: productId.value
        })
        await uni.showToast({title: '修改成功', mask: true})
    } else {
        await wrapWithLoadingPrompt(createInsuranceProduct)(form)
        await uni.showToast({title: '创建成功', mask: true})
    }

    await uni.navigateBack()
    eventChannel.emit('createdInsuranceProduct')
})

const riskWaringContents = template.split('\n')

const toast = (title: string) => uni.showToast({title, icon: "none"})
</script>

<template>
    <view class="createInsuranceProduct">
        <scroll-view class="main" scroll-y enable-back-to-top>
            <view class="wrapper">
                <view class="fieldset">
                    <ProductAssociationSelection v-model:companyName="form.insuranceCompanyName" v-model:productName="form.productName" v-model:productType="form.insuranceProductType" >
                        <template #companyName="slotProps">
                            <CompanySelector
                                label="公司名称"
                                placeholder="请选择"
                                :options="slotProps.range.map(item => ({ label: item, value: item }))"
                                :modelValue="form.insuranceCompanyName"
                                @update:modelValue="slotProps.update"
                                title="在售保险详情"
                                :border="false"
                                :disabled="shouldDisableCompanySelector"
                                required
                            />
                        </template>
                        <template #productName="slotProps">
                            <CompanySelector
                                v-if="form.insuranceCompanyName"
                                label="产品名称"
                                placeholder="请选择"
                                searchPlaceholder="输入产品名称进行搜索"
                                :options="slotProps.range.map(item => ({ label: item, value: item }))"
                                :modelValue="form.productName"
                                @update:modelValue="slotProps.update"
                                :disabled="!form.insuranceCompanyName"
                                title="在售保险详情"
                                :border="false"
                                required
                            />
                            <view v-else @click="toast('请先选择公司名称')">
                                <CompanySelector
                                    label="产品名称"
                                    placeholder="请选择"
                                    searchPlaceholder="输入产品名称进行搜索"
                                    :options="slotProps.range.map(item => ({ label: item, value: item }))"
                                    :modelValue="form.productName"
                                    @update:modelValue="slotProps.update"
                                    disabled
                                    title="在售保险详情"
                                    :border="false"
                                    required
                                />
                            </view>
                        </template>
                        <template #productType="slotProps">
                            <NormalPicker v-if="form.productName" label="产品类型" :range="slotProps.range" :modelValue="slotProps.value" @update:modelValue="slotProps.update" required />
                            <view v-else @click="toast('请先选择产品名称')">
                                <NormalPicker label="产品类型" :range="slotProps.range" :modelValue="slotProps.value" @update:modelValue="slotProps.update" disabled required />
                            </view>
                        </template>
                    </ProductAssociationSelection>
                </view>
                <view class="fieldset">
                    <PositiveNegativePicker class="isFreeInsurance" label="是否赠险" v-model="form.isFreeInsurance" required />
                </view>
                <view class="fieldset">
                    <MediaChooser label="产品图片" :count="5" v-model="form.productPicture" />
                </view>
                <view class="fieldset">
                    <StyledTextarea class="insuranceLiability" label="保险责任" placeholder="请输入或粘贴责任详情..." v-model="form.insuranceLiability" required />
                </view>
                <view class="fieldset">
                    <view class="terms">
                        <text class="label">条款详情</text>
                        <button class="thumbnail" :hidden="!form.terms" @click="form.terms = ''">已上传文件</button>
                        <button class="chooseTerms" :hidden="Boolean(form.terms)" @click="chooseTerms">上传PDF</button>
                    </view>
                </view>
                <view class="fieldset">
                    <view class="riskAdvisory">
                        <StyledTextarea class="riskAdvisoryTextArea" label="风险提示" placeholder="请输入或粘贴风险提示..." v-model="form.riskAdvisory" />
                    </view>
                    <view class="template">
                        <view class="title">
                            <text>模板</text>
                            <text class="copy" @tap="copy">复制</text>
                        </view>
                        <view class="value">
                            <view class="riskWaringContent" v-for="(riskWaringContent, index) in riskWaringContents" :key="index">
                                <view class="symbol" />
                                <text>{{riskWaringContent}}</text>
                            </view>
                        </view>
                    </view>
                </view>
            </view>
        </scroll-view>
        <view class="footer">
            <StyledButton class="save" size="large" type="primary" block :disabled="!isFormValid" @click="submit">{{ isEditMode ? '修改产品' : '保存产品' }}</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.createInsuranceProduct {
    background: #F6F7FA;
    display: flex;
    flex-direction: column;
    height: 100%;
}

.main {
    flex: 1;
    overflow: hidden;
}

.wrapper {
    padding: 20rpx;
    display: flex;
    flex-direction: column;
    row-gap: 20rpx;
}

.fieldset {
    display: flex;
    flex-direction: column;
    background: white;
    border-radius: 20rpx;
    overflow: hidden;
}

.riskAdvisory {
    display: block;
    position: relative;
}

.riskAdvisoryTextArea :deep(.label) {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.riskAdvisoryTextArea :deep(.label)::after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./riskWaring.svg") no-repeat center / contain;
}

.terms {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    column-gap: 94rpx;
    padding: 30rpx 24rpx;
    position: relative;
}

.label {
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
}

.thumbnail {
    color: #03CB77;
}

.chooseTerms {
    font-size: 28rpx;
    color: #06C6D6;
    display: flex;
    justify-content: center;
    column-gap: 8rpx;
}

.chooseTerms::before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./upload.svg") no-repeat center / contain;
}

.template {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 0 24rpx 30rpx;
}

.title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
}

.copy {
    color: #06C6D6;
    font-size: 24rpx;
    line-height: 36rpx;
}

.template .value {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
}

.riskWaringContent {
    display: flex;
    column-gap: 2rpx;
    line-height: 36rpx;
}

.symbol {
    height: 36rpx;
    display: flex;
    align-items: center;
    box-sizing: border-box;
}

.symbol::after {
    content: '';
    display: inline-block;
    width: 8rpx;
    height: 8rpx;
    margin: 9rpx;
    border-radius: 50%;
    background-color: rgba(6, 24, 37, 0.40);
}

.footer {
    background: white;
    padding: 24rpx 32rpx calc(env(safe-area-inset-bottom) + 24rpx) 32rpx;
}

</style>