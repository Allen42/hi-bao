<script setup lang="ts">
import {
    type fetchOrderDetail,
    deletePolicyDetail,
    updatePolicyDocumentsOfOrderV2
} from "@/services/agent";
import PolicyDocuments from "@/components/PolicyDocuments/PolicyDocuments.vue";
import PopupPolicyDelete from "@/components/AgentSide/PopupPolicyDelete/PopupPolicyDelete.vue";
import PopupUploadPolicy from "@/components/AgentSide/PopupUploadPolicy/PopupUploadPolicy.vue";
import {ref, watchEffect} from "vue";
import del from './del.png'
import edit from './edit.png'

const props = defineProps<{
    order: Partial<Pick<Awaited<ReturnType<typeof fetchOrderDetail>>,
        'policyInfoArray' | 'orderNumber' | 'productId'
    >>
}>()
const emit = defineEmits<{
    policyAdded: []
}>()
const popupPolicyDelete = ref<InstanceType<typeof PopupPolicyDelete>>()
const popupUploadPolicy = ref<InstanceType<typeof PopupUploadPolicy>>()
const policyIdToDelete = ref<number>()

watchEffect(async () => {
    if (!props.order.policyInfoArray || props.order.policyInfoArray.length === 0) {
        return;
    }

    for (const policy of props.order.policyInfoArray) {
        if (policy.policyDocuments && policy.policyDocuments.length > 0 && policy.policyDocuments.every(({ path }) => path.startsWith('http://tmp/'))) {
            const {policyNumber, price, policyId, type, productName} = policy;
            const { orderNumber, productId } = props.order;
            if (orderNumber && policyNumber && price !== undefined && productId) {
                try {
                    await updatePolicyDocumentsOfOrderV2({
                        policyId,
                        policyDocuments: policy.policyDocuments,
                        orderId: orderNumber,
                        policyNumber: policyNumber,
                        price: price || 0,
                        productId: String(productId),
                        type,
                        productName
                });
                } catch (error) {
                    console.error(`Failed to update policy documents for policy number: ${policyNumber}`, error);
                }
            }
        }
    }
}, { flush: 'post' });

const handleDeletePolicy = async () => {
    if (!policyIdToDelete.value) {
        return;
    }
    await deletePolicyDetail({orderId: props.order?.orderNumber || '', id: policyIdToDelete.value})
    emit('policyAdded');
    await uni.showToast({title: '刪除成功', icon: 'none'})
    policyIdToDelete.value = undefined;
}

const deletePolicy = async (id?: number) => {
    await popupPolicyDelete.value?.show()
    policyIdToDelete.value = id
}

const editPolicy = async (policy: any) => {
    if (!popupUploadPolicy.value) {
        return;
    }

    await popupUploadPolicy.value.show(props.order.orderNumber!, {
        policyId: policy.policyId,
        orderId: props.order.orderNumber!,
        policyNumber: policy.policyNumber,
        price: policy.price,
        productId: policy.productId,
        type: policy.type,
        productName: policy.productName,
        policyDocuments: policy.policyDocuments || [],
    });
}
</script>

<template>
    <view class="orderDetail">
        <view class="orderPolicyContainer" v-for="(policy, index) in props.order.policyInfoArray" :key="`${policy.policyId || index}`">
            <view class="title">
                <view class="orderLabel">保单{{index + 1}}</view>
                <view class="description">
                    <image :src="edit" @click="editPolicy(policy)" class="edit" />
                    <image :src="del" @click="deletePolicy(policy.policyId)" class="delete" />
                </view>
            </view>
            <view class="orderPolicy">
                <view class="main">
                    <view class="policyName">
                        <text class="label">产品名称</text>
                        <text class="value">{{ policy.productName }}</text>
                    </view>
                    <view class="policyNumber">
                        <text class="label">保单号</text>
                        <text class="value">{{ policy.policyNumber }}</text>
                    </view>
                    <view class="policyType">
                        <text class="label">类型</text>
                        <text class="value">{{ policy.type }}</text>
                    </view>
                    <view class="policyAmount">
                        <text class="label">金额</text>
                        <text class="value">{{ (policy.price || 0) / 100 }} 元</text>
                    </view>
                    <view class="policyDocuments">
                        <PolicyDocuments size="small" :upload-time="policy.policyDocumentUploadTime" v-model="policy.policyDocuments" />
                    </view>
                </view>
            </view>
        </view>
    </view>
    <PopupPolicyDelete ref="popupPolicyDelete" :on-delete-confirm="handleDeletePolicy"/>
    <PopupUploadPolicy ref="popupUploadPolicy" :is-editing="true" @policy-added="emit('policyAdded')" />
</template>

<style scoped>
.orderDetail {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
}

.title {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.orderLabel {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    font-weight: bold;
}

.description {
    display: flex;
    gap: 32rpx;
    align-items: center;
}

.edit,
.delete {
    flex-shrink: 0;
    width: 36rpx;
    height: 36rpx;
}

.orderPolicyContainer {
    padding: 24rpx;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    align-items: flex-start;
    color: rgba(6, 20, 37, 0.80);
    background: #fff;
    border-radius: 20rpx;
    box-shadow: 0 4rpx 8rpx 0 rgba(0, 0, 0, 0.02);
}

.orderPolicy {
    width: 100%;
    border-radius: 20rpx;
    background: white;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    align-items: flex-start;
    color: rgba(6, 20, 37, 0.80);
    margin-bottom: 16rpx;
}

.main {
    width: 100%;
    box-sizing: border-box;
}

.policyName,
.policyNumber,
.policyType,
.policyAmount {
    width: 100%;
    display: flex;
    justify-content: space-between;
    column-gap: 12rpx;
    padding: 24rpx 0;
    font-size: 28rpx;
    line-height: 44rpx;
}

.policyName,
.policyNumber,
.policyType,
.policyAmount {
    border-bottom: 1rpx solid rgba(6, 28, 37, 0.08);
}

.policyNumber .value,
.policyAmount .value,
.policyType .value {
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.label {
    width: 5.5em;
}

.policyDocument .value {
    display: flex;
    flex-direction: row;
    align-items: center;
    column-gap: 16rpx;
    row-gap: 16rpx;
}

.policyDocuments {
    padding-top: 24rpx;
    padding-bottom: 16rpx;
}
</style>