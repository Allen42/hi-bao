<script setup lang="ts">
import {onMounted, reactive, ref} from 'vue'
import AssetsSummary from "@/packages/agent-side/finance/components/AssetsSummary/AssetsSummary.vue";
import AssetsDetail from "@/packages/agent-side/finance/components/AssetsDetail/AssetsDetail.vue";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import {fetchMyWalletByMonth} from "@/services/agent";
import TimePicker from "@/components/AgentSide/TimePicker/TimePicker.vue";

const myWallet = reactive<Partial<Awaited<ReturnType<typeof fetchMyWalletByMonth>>>>({})
const popupSelectTime = ref<InstanceType<typeof TimePicker>>()
const time = reactive<{
    year: number
    month: number
}>({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
})

const onSelectTime = async () => {
    const selectedTime = await popupSelectTime.value?.show()
    if(!selectedTime) return
    Object.assign(time, selectedTime)
    await loadMyWalletByMonth()
}
const loadMyWalletByMonth = async () => {
    Object.assign(myWallet, await fetchMyWalletByMonth(`${time.year}-${time.month < 10 ? '0' + time.month : time.month}`))
    if(myWallet.package_info && myWallet.mchId) {
        if (wx.canIUse('requestMerchantTransfer')) {
            wx.requestMerchantTransfer({
                mchId: myWallet.mchId,
                appId: wx.getAccountInfoSync().miniProgram.appId,
                package: myWallet.package_info,
                success: (res) => {
                    console.log('success:', res);
                    uni.showToast({ title: '提现成功', icon: 'success' });
                },
                fail: (res) => {
                    console.log('fail:', res);
                    uni.showToast({ title: '提现失败', icon: 'none' });
                },
            });
        } else {
            wx.showModal({
                content: '你的微信版本过低，请更新至最新版本。',
                showCancel: false,
            });
        }
    }

}
onMounted(loadMyWalletByMonth)
</script>

<template>
    <view class="myWallet">
        <NavigationBar hue="white">我的钱包</NavigationBar>
        <AssetsSummary :myWallet="myWallet" @withdrawSuccess="loadMyWalletByMonth"/>
        <view class="main">
            <AssetsDetail class="assetsDetail" :myWallet="myWallet" :time="time" @selectTime="onSelectTime"/>
        </view>
    </view>
    <TimePicker ref="popupSelectTime" />
</template>

<style scoped>
.myWallet {
    width: 100%;
    height: 100%;
    background: url("background.png") no-repeat center / cover;
    display: flex;
    flex-direction: column;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.main {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

.assetsDetail {
    flex: 1;
    overflow: hidden;
}
</style>
