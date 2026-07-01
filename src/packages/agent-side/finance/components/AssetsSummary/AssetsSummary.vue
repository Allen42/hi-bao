<script setup lang="ts">
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {applicationForWithdrawal, fetchAgentProfile, type fetchMyWalletByMonth} from "@/services/agent";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const props = defineProps<{
    myWallet: Partial<Pick<Awaited<ReturnType<typeof fetchMyWalletByMonth>>, 'totalAssets'>>
}>()

const emit = defineEmits<{
    (e: "withdrawSuccess"): void;
}>();

const withdrawDeposit = wrapWithErrorMessage(async () => {
    const {realName} = await fetchAgentProfile()
    const { package_info, mchid } = await applicationForWithdrawal({amount: Number(props.myWallet.totalAssets) * 100, agentName: realName})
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
    <view class="assetsSummary">
        <text>总资产（元）</text>
        <view class="main">
            <text class="symbol">￥</text>{{myWallet.totalAssets}}
        </view>
        <view class="operates">
            <!-- TODO: 提现功能待后端在后台对接微信零钱流程 -->
            <StyledButton class="withdrawDeposit" @click="withdrawDeposit">提现</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.assetsSummary {
    padding: 36rpx 0 65rpx 32rpx;
    box-sizing: border-box;
    color: #fff;
    position: relative;
    overflow: visible;
}

.main {
    display: flex;
    align-items: flex-end;
    color: white;
    font-size: 68rpx;
    font-weight: bold;
    margin: 16rpx 0 36rpx;
}

.symbol {
    font-size: 36rpx;
    margin-bottom: 13rpx;
}

.operates {
    display: flex;
    align-items: center;
    column-gap: 24rpx;
    width: fit-content;
}

.withdrawDeposit.withdrawDeposit :deep(button){
    width: 160rpx;
    height: 80rpx;
}

.withdrawDeposit.withdrawDeposit :deep(button) {
    color: rgba(6, 20, 37, 0.80);
    background-color: rgba(255, 255, 255, 0.50);
}
</style>
