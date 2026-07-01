<script setup lang="ts">
import {reactive, ref, watch, inject, computed, nextTick} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import SearchInput from "@/packages/client-side/order/components/InsuranceProductInfoSummary/SearchInput.vue";
import OptionSelector from "@/components/OptionSelector/OptionSelector.vue";
import {providerKey} from './keys'
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {queryInsuranceProductInfo} from "@/services/client";
import EmptyData from "@/components/EmptyData/EmptyData.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";

type SearchLabelType = '保险公司' | '产品名称' | '险种'
const slideUp = ref<InstanceType<typeof SlideUp>>()
const searchContent = ref('')
const searchLabel = ref<SearchLabelType>('保险公司')
const selectValue = ref('')
const insuranceProductInfo = reactive<Awaited<ReturnType<typeof queryInsuranceProductInfo>>>({
    options: [],
    totalCount: 0,
    isEmpty: false,
    noMoreToLoad: true
})
const {insuranceCompany, productName, insuranceType} = inject(providerKey) || {}
const currentPage = ref(1)

const queryParameter = computed(() => ({
    searchLabel: searchLabel.value,
    searchContent: searchContent.value,
    associationCondition: {
        insuranceCompany: searchLabel.value === '保险公司' ? '' : insuranceCompany?.value,
        productName: searchLabel.value === '产品名称' ? '' : productName?.value,
        insuranceType: searchLabel.value === '险种' ? '' : insuranceType?.value
    },
    pageSize: 20,
    currentPage: 1
}))
const scrollTop = ref(0)
const scrollToTop = async () => {
    scrollTop.value = 1
    await nextTick()
    scrollTop.value = 0
}
const onQueryInsuranceProductInfo = wrapWithErrorMessage(wrapWithLoadingPrompt(async () => {
    Object.assign(insuranceProductInfo, await queryInsuranceProductInfo(queryParameter.value))
    currentPage.value = 1
    await scrollToTop()
}))
watch(searchContent, onQueryInsuranceProductInfo)

const loadMore = async () => {
    if(insuranceProductInfo.noMoreToLoad) return
    const {options, noMoreToLoad} = await queryInsuranceProductInfo({...queryParameter.value, currentPage: ++currentPage.value})
    Object.assign(insuranceProductInfo, {noMoreToLoad})
    insuranceProductInfo?.options?.push(...options)
}
const show = async (label: SearchLabelType) => {
    searchLabel.value = label
    onQueryInsuranceProductInfo().then(() => {})
    return slideUp.value?.show()
}
defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp">
        <PopupPanel :title="`选择${searchLabel}`" @close="slideUp?.hide()" isCloseIconHide>
            <view class="header">
                <SearchInput v-model="searchContent" :searchLabel="searchLabel"/>
            </view>
            <scroll-view class="main" scroll-y :scroll-top="scrollTop" @scrolltolower="loadMore">
                <OptionSelector :options="insuranceProductInfo.options" v-model="selectValue" />
                <EmptyData v-if="insuranceProductInfo.isEmpty" description="" />
            </scroll-view>
            <view class="footer">
                <StyledButton class="cancel" size="large" type="text" block @click="slideUp?.hide()">取消</StyledButton>
                <StyledButton class="confirm" size="large" type="text" block @click="slideUp?.hide(selectValue)" :disabled="!selectValue">确定</StyledButton>
            </view>
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>
.header {
    padding: 0 40rpx 24rpx 40rpx;
    box-sizing: border-box;
}
.main {
    position: relative;
    height: 550rpx;
}
.main::before {
    position: absolute;
    z-index: 1;
    bottom: 0;
    content: '';
    width: 100%;
    height: 85rpx;
    pointer-events: none;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.00) 0%, #FFF 100%);
}
.footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 108rpx;
    padding: 0 40rpx 20rpx 40rpx;
    box-sizing: border-box;
}
.footer:before {
    content: '';
    order: 0;
    width: 1rpx;
    height: 40rpx;
    background: rgba(6, 28, 37, 0.08);
    box-sizing: border-box;
}
.cancel,
.confirm {
    flex: 1;
}
.cancel {
    order: -1;
}
.cancel.cancel :deep(button) {
    font-weight: normal;
}
.confirm.confirm :deep(button) {
    color: #06C6D6;
}
</style>
