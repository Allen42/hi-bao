<script setup lang="ts">
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {applicationForWithdrawal, fetchAgentProfile, type fetchIncomeDetailByMonth} from "@/services/agent";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
const props = defineProps<{
    incomes: Partial<Pick<Awaited<ReturnType<typeof fetchIncomeDetailByMonth>>, 'totalAssets'>>
}>()

const emit = defineEmits<{
    (e: "withdrawSuccess"): void;
}>();

const withdrawDeposit = wrapWithErrorMessage(async () => {
    const {realName} = await fetchAgentProfile()
    const { package_info, mchid } = await applicationForWithdrawal({amount: Number(props.incomes.totalAssets) * 100, agentName: realName})
    if (package_info && mchid) {
        if(wx.canIUse('requestMerchantTransfer')) {
            wx.requestMerchantTransfer({
                mchId: mchid,
                appId: wx.getAccountInfoSync().miniProgram.appId,
                package: package_info,
                success: (res) => {
                    console.log('success:', res);
                    uni.showToast({ title: '提现成功', icon: 'success' });
                    emit("withdrawSuccess");
                },
                fail: (res) => {
                    console.log('fail:', res);
                    uni.showToast({ title: '提现失败', icon: 'none' });
                },
            });
        }else {
            wx.showModal({
                content: '你的微信版本过低，请更新至最新版本。',
                showCancel: false,
            });
        }
    }
})
</script>

<template>
    <view class="incomeSummary">
        <view class="main">
            <text>总资产（元）</text>
            <view class="totalAssets">
                <text class="symbol">￥</text>{{incomes.totalAssets}}
            </view>
        </view>
        <!-- TODO 提现功能待后端在后台对接微信零钱流程 -->
        <StyledButton class="withdrawDeposit" @click="withdrawDeposit">去提现</StyledButton>
    </view>
</template>

<style scoped>
.incomeSummary {
    padding: 42rpx 32rpx 54rpx;
    color: #fff;
    font-size: 28rpx;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    position: relative;
}

.main {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}

.totalAssets {
    display: flex;
    align-items: flex-end;
    color: white;
    font-size: 68rpx;
    font-weight: bold;
}

.symbol {
    font-size: 36rpx;
    margin-bottom: 13rpx;
}

.withdrawDeposit.withdrawDeposit :deep(button) {
    width: 160rpx;
    height: 80rpx;
    color: rgba(6, 20, 37, 0.80);
    background-color: rgba(255, 255, 255, 0.50);
    margin-bottom: 16rpx;
}
</style>
