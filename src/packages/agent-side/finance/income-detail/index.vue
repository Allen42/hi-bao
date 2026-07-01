<script setup lang="ts">
import IncomeRecordItem from "@/packages/agent-side/finance/components/IncomeRecordItem/IncomeRecordItem.vue";
import IncomeSummary from "@/packages/agent-side/finance/components/IncomeSummary/IncomeSummary.vue";
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue'
import {onMounted, reactive, ref} from "vue";
import {fetchIncomeDetailByMonth} from "@/services/agent";
import {TradeType} from "@/types/agent/http";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import TimePicker from "@/components/AgentSide/TimePicker/TimePicker.vue";

const props = defineProps<{
    tradeType: TradeType | null
}>()
const title = ref('打赏收入')
const incomes = reactive<Partial<Awaited<ReturnType<typeof fetchIncomeDetailByMonth>>>>({})
const timePicker = ref<InstanceType<typeof TimePicker>>()

const time = reactive<{
    year: number
    month: number
}>({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
})
const selectTime = async () => {
    const selectedTime = await timePicker.value?.show()
    if(!selectedTime) return
    Object.assign(time, selectedTime)
    await onFetchIncomeDetailByMonth()
}
const onFetchIncomeDetailByMonth = async () => {
    if(props.tradeType === null) throw new Error('缺失查询类型！')
    Object.assign(incomes, await fetchIncomeDetailByMonth({
        tradeType: props.tradeType,
        yearMonth: `${time.year}-${time.month < 10 ? '0' + time.month : time.month}`
    }))
    if(incomes.package_info && incomes.mchId) {
        if (wx.canIUse('requestMerchantTransfer')) {
            wx.requestMerchantTransfer({
                mchId: incomes.mchId,
                appId: wx.getAccountInfoSync().miniProgram.appId,
                package: incomes.package_info,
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

onMounted(wrapWithErrorMessage(async () => {
    title.value = props.tradeType == TradeType.Reward ? '打赏收入' : '1v1专家咨询'
    await onFetchIncomeDetailByMonth()
}))

</script>

<template>
    <view class="incomeDetail">
        <NavigationBar hue="white">{{title}}</NavigationBar>
        <IncomeSummary :incomes="incomes" @withdrawSuccess="onFetchIncomeDetailByMonth"/>
        <view class="main">
            <view class="title">
                <text class="titleText">收入明细</text>
                <text class="time" @click="selectTime">{{`${time?.year}.${time?.month}`}}</text>
            </view>
            <scroll-view class="scrollView" scroll-y>
                <view class="content">
                    <IncomeRecordItem v-for="(incomeInfo, index) in incomes.incomesInfo" :key="index" :incomeInfo="incomeInfo"/>
                </view>
            </scroll-view>
        </view>
        <TimePicker ref="timePicker" />
    </view>
</template>

<style scoped>
.incomeDetail {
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
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.8) 0%, #FFFFFF 13.73%);
    border-radius: 28rpx 28rpx 0 0;
    box-shadow: 0 8rpx 6rpx 0 rgba(255, 255, 255, 0.41);
    display: flex;
    flex-direction: column;
}

.title {
    display: flex;
    justify-content: space-between;
    padding: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
}

.titleText {
    font-weight: bold;
}

.time {
    display: flex;
    align-items: center;
    column-gap: 4rpx;
}

.time::after {
    content: '';
    width: 28rpx;
    height: 28rpx;
    background: url("down.svg") no-repeat center / contain;
}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.content {
    height: fit-content;
    padding: 32rpx 32rpx calc(env(safe-area-inset-bottom) + 32rpx) 32rpx;
    display: flex;
    flex-direction: column;
    row-gap: 30rpx;
    background-color: #fff;
    border-radius: 28rpx 28rpx 0 0;
}
</style>
