<script setup lang="ts">
import Panel from "@/components/Tabs/Panel.vue";
import EndLine from "@/components/EndLine/EndLine.vue";
import InsuranceProductItem from "@/packages/agent-side/product/components/InsuranceProductItem/InsuranceProductItem.vue"
import {AuthenticationStatus, type TypesOfInsuranceProduct} from "@/types/agent/http";
import {ref, reactive, inject, computed} from "vue";
import {
    deleteProducts,
    fetchInsuranceProducts,
    updateProductsToTop,
    updateProductSaleStatus,
    fetchAuthenticationInfo, ensurePhoneNumberAuthenticated
} from "@/services/agent";
import EmptyProducts from "@/components/AgentSide/EmptyProducts/EmptyProducts.vue";
import StyledCheckbox from "@/components/StyledCheckbox/StyledCheckbox.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {providerKey} from "@/packages/agent-side/product/shelf-management/keys";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import StyledCheckboxGroup from "@/components/StyledCheckbox/StyledCheckboxGroup.vue";
import PopupDeleteConfirmation from "@/packages/agent-side/product/components/PopupDeleteConfirmation/PopupDeleteConfirmation.vue";
import { onShow as uniOnShow } from '@dcloudio/uni-app'
import PopupAuthentication from "@/components/AgentSide/PopupAuthentication/PopupAuthentication.vue";

const productIds = ref<string[]>([])
const popupAuthentication = ref<InstanceType<typeof PopupAuthentication>>()
const props = defineProps<{
    panelLabel: string
    type?: TypesOfInsuranceProduct
}>()
const emits = defineEmits<{
    updateProductInfo: [value: string]
    createProduct: []
}>()
const popupDeleteConfirmation = ref<InstanceType<typeof PopupDeleteConfirmation>>()

const products = reactive<Awaited<ReturnType<typeof fetchInsuranceProducts>>>({
    insuranceProducts: [],
    isEmpty: false,
    isNoMoreData: false,
    insuranceProductsCount: '( 0个 )'
})

uniOnShow(wrapWithErrorMessage(async () => {
  await updateProducts()
  productIds.value = []
}))

const updateProducts = async () => {
    Object.assign(products, await fetchInsuranceProducts(props.type))
}

const onDeleteProducts = wrapWithErrorMessage(async () => {
  popupDeleteConfirmation.value?.show();
})

const handleDeleteConfirm = wrapWithErrorMessage(async () => {
  await deleteProducts(productIds.value)
  await uni.showToast({title: '删除成功', icon: 'none'})
  await updateProducts()
  productIds.value = []
  emits('updateProductInfo', products.insuranceProductsCount)
})

const onUpdateProductsToTop = wrapWithErrorMessage(async () => {
    await updateProductsToTop(productIds.value)
    await uni.showToast({title: '置顶成功', icon: 'none'})
    await updateProducts()
    emits('updateProductInfo', products.insuranceProductsCount)
})

const onShow = wrapWithErrorMessage(async () => {
    await updateProducts()
    productIds.value = []
})

const handleToggleSaleStatus = wrapWithErrorMessage(async (productId: string) => {
  try {
    const product = products.insuranceProducts.find(p => p.id === productId)
    if (!product) return
    const newStatus = product.productSale === '已下架' ? 1 : 0
    await updateProductSaleStatus({id: Number(productId), saleOnOrOff: newStatus})
    await updateProducts()
    await uni.showToast({
      title: `${newStatus ? '上架' : '下架'}成功`,
      icon: 'none'
    })
    emits('updateProductInfo', products.insuranceProductsCount)
  } catch (error) {
    console.error('切换销售状态失败:', error)
    await uni.showToast({
      title: '操作失败',
      icon: 'none'
    })
  }
})

const context = inject(providerKey)

const isCheckAll = computed({
    get: () => !products.isEmpty && products.insuranceProducts.every(({id}) => productIds.value.includes(id)),
    set: (value) => value ? productIds.value = products.insuranceProducts.map(({id}) => id) : productIds.value = []
})

const toCreateInsuranceProduct = async () => {
  const isAuthed = await ensurePhoneNumberAuthenticated()
  if (!isAuthed) return
  const { authenticationStatus } = await fetchAuthenticationInfo()
  if(authenticationStatus != AuthenticationStatus.FULLY_AUTHENTICATED) {
    return popupAuthentication.value?.show()
  }
  await uni.navigateTo({url: `/packages/agent-side/product/create-insurance-product/index`})
}
</script>

<template>
    <Panel :label="panelLabel" :defaultActive="panelLabel === '全部'" @show="onShow">
        <view class="wrapper">
            <scroll-view class="scrollView" scroll-y enable-back-to-top>
                <view class="content">
                    <StyledCheckboxGroup block v-model="productIds">
                        <view class="main">
                            <InsuranceProductItem v-for="insuranceProduct in products.insuranceProducts"
                                :key="insuranceProduct.id"
                                :insuranceProduct="insuranceProduct"
                                 @toggle-sale-status="handleToggleSaleStatus"/>
                        </view>
                    </StyledCheckboxGroup>
                    <EmptyProducts v-show="products.isEmpty" @click="toCreateInsuranceProduct"/>
                    <EndLine v-show="products.isNoMoreData">已加载全部产品</EndLine>
                </view>
            </scroll-view>
            <view class="operates" v-show="context?.isModifying?.value">
                <StyledCheckbox v-model="isCheckAll" :disabled="products.isEmpty">全选</StyledCheckbox>
                <view class="options">
                    <StyledButton class="top" block @click="onUpdateProductsToTop" :disabled="!productIds.length">置顶产品</StyledButton>
                    <StyledButton class="delete" block @click="onDeleteProducts" :disabled="!productIds.length">删除</StyledButton>
                </view>
            </view>
            <view class="operates" v-show="!context?.isModifying?.value && !products.isEmpty">
                <view class="createProducts" @click="toCreateInsuranceProduct">创建产品</view>
            </view>
        </view>
    </Panel>
    <PopupDeleteConfirmation ref="popupDeleteConfirmation" :on-delete-confirm="handleDeleteConfirm"/>
    <PopupAuthentication ref="popupAuthentication" />
</template>

<style scoped>
.wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.content {
    padding-bottom: env(safe-area-inset-bottom);
}

.main {
    width: 100%;
    display: flex;
    flex-direction: column;
}

.operates {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 32rpx 32rpx calc(env(safe-area-inset-bottom) + 32rpx);
}

.operates[hidden] {
    display: none;
}

.options {
    display: flex;
    align-items: center;
    column-gap: 24rpx;
}

.delete.delete :deep(button) {
    width: 160rpx;
    background-color: rgba(248, 79, 82, 0.15);
    color: #F84F52;
}

.createProducts {
  border-radius: 12rpx;
  background: #06C6D6;
  width: 686rpx;
  height: 104rpx;
  color: #FFF;
  font-size: 32rpx;
  font-weight: bold;
  line-height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>