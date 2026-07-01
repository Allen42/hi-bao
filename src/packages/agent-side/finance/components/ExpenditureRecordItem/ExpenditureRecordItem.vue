<script setup lang="ts">
import {applyRefund, type fetchMyWalletByMonth} from "@/services/agent";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError} from "@/services/common";
import {ref} from "vue";
import PopupToast from "@/components/PopupToast/PopupToast.vue";

const props = defineProps<{
   expenditure: Partial<Awaited<ReturnType<typeof fetchMyWalletByMonth>>['expenditures'][number]>
}>()

const popupToast = ref<InstanceType<typeof PopupToast>>()
const isBeingRefunded = ref(Boolean(props.expenditure.isBeingRefunded))

const toApplyRefund = wrapWithErrorMessage(async () => {
    const orderNumber = props.expenditure?.orderNumber
    if(!orderNumber) throw new APIError('缺少订单号')
    await applyRefund(orderNumber)
    popupToast.value?.show({title: '申请成功，请耐心等待处理', icon: 'success', duration: 2000})
    isBeingRefunded.value = true
})

</script>

<template>
    <view class="expenditureRecordItem">
        <view class="main">
            <view class="summary">
                <view class="expenditureProjectAndAmount">
                    <text class="expenditureProject">{{expenditure.expenditureProject}}</text>
                    <text class="expenditureAmount">{{expenditure.expenditureAmount}}</text>
                </view>
                <text class="expenditureInfo">{{expenditure.expenditureInfo}}</text>
            </view>
        </view>
        <view class="footer">
            <text class="expenditureTime">{{expenditure.expenditureTime}}</text>
            <view class="refundSuccessful" v-if="expenditure.isRefundSuccessful">退款成功</view>
            <StyledButton v-else size="small" @click="toApplyRefund" :disabled="isBeingRefunded">
                {{isBeingRefunded ? '退款中' : '申请退款'}}
            </StyledButton>
        </view>
        <PopupToast ref="popupToast" />
    </view>
</template>

<style scoped>
.expenditureRecordItem {
    padding: 30rpx 0;
}

.main {
    display: flex;
    align-items: center;
    column-gap: 12rpx;
}

.main::before {
    content: '';
    width: 64rpx;
    height: 64rpx;
    border-radius: 50%;
    background: url("vipIcon.svg") no-repeat center / contain;
}

.summary {
    display: flex;
    flex-direction: column;
    row-gap: 4rpx;
    flex: 1;
}

.expenditureProjectAndAmount {
    width: 100%;
    display: flex;
    justify-content: space-between;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
}

.footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-left: 64rpx;
    column-gap: 12rpx;
}

.expenditureProject {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}

.expenditureInfo,
.expenditureTime {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}

.refundSuccessful {
    color: #06C6D6;
    font-size: 24rpx;
}
</style>
