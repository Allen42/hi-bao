<script setup lang="ts">
import {onMounted, reactive, ref, toValue} from "vue";
import {ensurePhoneNumberAuthenticated, fetchAuthenticationInfo, fetchInsuranceProductsSummary} from "@/services/agent";
import Tabs from '@/components/Tabs/Tabs.vue'
import InsuranceProductItem from "@/components/AgentSide/InsuranceProductItem/InsuranceProductItem.vue";
import StarAgentConsultationProductItem from "@/components/AgentSide/StarAgentConsultationProductItem/StarAgentConsultationProductItem.vue";
import {typesOfInsuranceProduct, AuthenticationStatus} from "@/types/agent/http";
import Panel from "@/components/Tabs/Panel.vue";
import EmptyProducts from "@/components/AgentSide/EmptyProducts/EmptyProducts.vue";
import {onShow} from "@dcloudio/uni-app";
import PopupAuthentication from "@/components/AgentSide/PopupAuthentication/PopupAuthentication.vue";

const insuranceProductsSummary = reactive<Awaited<ReturnType<typeof fetchInsuranceProductsSummary>>>({
    insuranceProducts: [],
    insuranceProductCount: '',
    isEmpty: false
})

const updateInsuranceProducts = async () => {
    const tab = toValue(activeTabValue)
    const newInsuranceProductsSummary = indexOfProductType.value === 1 ? await fetchInsuranceProductsSummary('1V1明星咨询服务') : await fetchInsuranceProductsSummary(tab === '全部' ? undefined : tab)
    Object.assign(insuranceProductsSummary, newInsuranceProductsSummary)
}

onMounted(async () => {
    await updateInsuranceProducts()
})
const popupAuthentication = ref<InstanceType<typeof PopupAuthentication>>()
const productTypes = ['我的产品', '1V1明星咨询服务']
const indexOfProductType = ref(0)
const tabs = ['全部', ...typesOfInsuranceProduct] as const
const activeTabValue = ref<typeof tabs[number]>(tabs[0])

const changeTabValue = async (tabValue: typeof tabs[number]) => {
    activeTabValue.value = tabValue
    Object.assign(insuranceProductsSummary, await updateInsuranceProducts())
}
const changeProductType = async (selectedProductTypeIndex: number) => {
    indexOfProductType.value = selectedProductTypeIndex
    Object.assign(insuranceProductsSummary, await updateInsuranceProducts())
}

const toShelfManagement = async () => {
    const {eventChannel} = await uni.navigateTo({url: "/packages/agent-side/product/shelf-management/index"})
    await new Promise<void>(eventChannel.once.bind(eventChannel, 'updateProducts'))
    await updateInsuranceProducts()
}

const toCreateInsuranceProduct = async () => {
    const isAuthed = await ensurePhoneNumberAuthenticated()
    if (!isAuthed) return
    const { authenticationStatus } = await fetchAuthenticationInfo()
    if(authenticationStatus != AuthenticationStatus.FULLY_AUTHENTICATED) {
      return popupAuthentication.value?.show()
    }
    const {eventChannel} = await uni.navigateTo({url: `/packages/agent-side/product/create-insurance-product/index`})
    eventChannel.once('createdInsuranceProduct', updateInsuranceProducts)
}

const toCreateStarAgentConsultationProduct = async () => {
    const {eventChannel} = await uni.navigateTo({url: `/packages/agent-side/product/create-consulting-service/index`})
    eventChannel.once('createdStarAgentConsultationProduct', updateInsuranceProducts)
}
onShow(updateInsuranceProducts)

const showAuthenticationPopup = async () => {
    const { authenticationStatus } = await fetchAuthenticationInfo()
    if (authenticationStatus != AuthenticationStatus.FULLY_AUTHENTICATED) {
        popupAuthentication.value?.show()
        return true
    }
    return false
}

defineExpose({
    showAuthenticationPopup
})
</script>

<template>
    <view class="insuranceProductsManagementSummary">
        <view class="header">
            <view class="insuranceProductsTypeAndCount">
                <picker :range="productTypes" :value="indexOfProductType" @change="changeProductType(Number($event.detail.value))">
                    <view class="productTypes">{{productTypes[indexOfProductType]}}</view>
                </picker>
                <text class="count">{{insuranceProductsSummary.insuranceProductCount}}</text>
            </view>
            <view class="insuranceProductsManagement" @click="toShelfManagement">货架管理</view>
        </view>
        <view v-show="indexOfProductType === 0">
            <Tabs border scrollable>
                <Panel v-for="(label, index) in tabs" :key="index" :defaultActive="label === '全部'" :label="label" @show="changeTabValue(label)">
                    <InsuranceProductItem v-for="insuranceProduct in insuranceProductsSummary.insuranceProducts"
                        :key="insuranceProduct.id"
                        :insuranceProduct="insuranceProduct" />
                    <EmptyProducts v-show="insuranceProductsSummary.isEmpty" @click="toCreateInsuranceProduct"/>
                </Panel>
            </Tabs>
        </view>
        <view v-show="indexOfProductType === 1">
            <StarAgentConsultationProductItem v-for="insuranceProduct in insuranceProductsSummary.insuranceProducts"
                :key="insuranceProduct.id"
                :starAgentConsultationProduct="insuranceProduct" />
            <EmptyProducts v-show="insuranceProductsSummary.isEmpty" @click="toCreateStarAgentConsultationProduct"/>
        </view>
    </view>
    <PopupAuthentication ref="popupAuthentication" />
</template>

<style scoped>
.insuranceProductsManagementSummary {
    margin-bottom: 24rpx;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}

.header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0 32rpx;
}

.insuranceProductsTypeAndCount {
    display: flex;
    align-items: center;
    column-gap: 24rpx;
}

.productTypes {
    padding: 6rpx 16rpx;
    background-color: rgba(6, 26, 37, 0.05);
    border-radius: 12rpx;
    font-size: 28rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 44rpx;
    display: flex;
    align-items: center;
    column-gap: 4rpx;
}

.productTypes::after {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: url("./down.svg") no-repeat center / contain;
}

.count {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}

.insuranceProductsManagement {
    color: #06C6D6;
    font-size: 28rpx;
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.insuranceProductsManagement::before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./insuranceProductsManagement.svg") no-repeat center / contain;
}
</style>
