<script setup lang="ts">
import StarAgentConsultationProductItem from '@/packages/agent-side/product/components/StarAgentConsultationProductItem/StarAgentConsultationProductItem.vue'
import {ref, reactive, inject, computed, onMounted} from "vue";
import {deleteProducts, fetchInsuranceProducts, updateProductsToTop} from "@/services/agent";
import EmptyProducts from "@/components/AgentSide/EmptyProducts/EmptyProducts.vue";
import EndLine from "@/components/EndLine/EndLine.vue";
import StyledCheckbox from "@/components/StyledCheckbox/StyledCheckbox.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {providerKey} from "@/packages/agent-side/product/shelf-management/keys";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import StyledCheckboxGroup from "@/components/StyledCheckbox/StyledCheckboxGroup.vue";
import PopupDeleteConfirmation
    from "@/packages/agent-side/product/components/PopupDeleteConfirmation/PopupDeleteConfirmation.vue";

const popupDeleteConfirmation = ref<InstanceType<typeof PopupDeleteConfirmation>>()
const products = reactive<Awaited<ReturnType<typeof fetchInsuranceProducts>>>({
    insuranceProducts: [],
    isEmpty: false,
    isNoMoreData: false,
    insuranceProductsCount: ''
})
const productIds = ref<string[]>([])

const emits = defineEmits<{
    updateProductInfo: [value: string]
}>()

onMounted(async () => {
    await updateProducts()
})

const updateProducts = async () => {
    Object.assign(products, await fetchInsuranceProducts('1V1明星咨询服务'))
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

const isCheckAll = computed({
    get: () => !products.isEmpty && products.insuranceProducts.every(({id}) => productIds.value.includes(id)),
    set: (value) => value ? productIds.value = products.insuranceProducts.map(({id}) => id) : productIds.value = []
})
const context = inject(providerKey)

const toCreateStarAgentConsultationProduct = async () => {
    await uni.navigateTo({url: `/packages/agent-side/product/create-consulting-service/index`})
}
</script>

<template>
    <view class="serviceProducts">
        <scroll-view class="scrollView" scroll-y>
            <view class="content">
                <StyledCheckboxGroup block v-model="productIds">
                    <view class="main">
                        <StarAgentConsultationProductItem class="starAgentConsultationProductItem" v-for="insuranceProduct in products.insuranceProducts"
                            :key="insuranceProduct.id"
                            :starAgentConsultationProduct="insuranceProduct" />
                    </view>
                </StyledCheckboxGroup>
                <EmptyProducts v-show="products.isEmpty" @click="toCreateStarAgentConsultationProduct">
                    暂未查询到1V1明星咨询服务信息！
                </EmptyProducts>
                <EndLine v-show="products.isNoMoreData">已加载全部产品</EndLine>
            </view>
        </scroll-view>
        <view class="operates" v-show="context?.isModifying">
            <StyledCheckbox v-model="isCheckAll" :disabled="products.isEmpty">全选</StyledCheckbox>
            <view class="options">
                <StyledButton class="top" block @click="onUpdateProductsToTop" :disabled="!productIds.length">置顶产品</StyledButton>
                <StyledButton class="delete" block @click="onDeleteProducts" :disabled="!productIds.length">删除</StyledButton>
            </view>
        </view>
    </view>
    <PopupDeleteConfirmation ref="popupDeleteConfirmation" :on-delete-confirm="handleDeleteConfirm"/>
</template>

<style scoped>
.serviceProducts {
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
</style>