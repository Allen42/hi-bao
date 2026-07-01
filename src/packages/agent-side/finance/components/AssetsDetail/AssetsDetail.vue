<script setup lang="ts">
import {computed, ref} from "vue";
import type {fetchMyWalletByMonth} from "@/services/agent";
import ExpenditureRecordItem from "@/packages/agent-side/finance/components/ExpenditureRecordItem/ExpenditureRecordItem.vue";
import qs from "qs";
import {TradeType} from "@/types/agent/http";

const tabs = ['收入', '支出']
const activeTab = ref('收入')
defineProps<{
    myWallet: Partial<Pick<Awaited<ReturnType<typeof fetchMyWalletByMonth>>, 'rewardIncome' | 'expertConsultingIncome' | 'expenditures'>>
    time: {
        year: number,
        month: number
    }
}>()

defineEmits<{
    selectTime: []
}>()

const isIncomeActive = computed(() => activeTab.value === '收入')
</script>

<template>
    <view :class="['assetsDetail', {incomeActive: isIncomeActive}]">
        <view class="filterTabs">
            <view class="tabBar">
                <text
                    :class="['tab', {active: activeTab === tabName}]"
                    v-for="(tabName, index) in tabs" :key="index" @click="activeTab = tabName"
                >{{tabName}}</text>
            </view>
            <view class="filterTime" @click="$emit('selectTime')">{{`${time?.year}.${time?.month}`}}</view>
        </view>
        <scroll-view class="scrollView" scroll-y>
            <view class="main">
                <view class="incomeDetail" v-show="isIncomeActive">
                    <navigator class="rewardIncome" :url="`/packages/agent-side/finance/income-detail/index?${qs.stringify({tradeType: TradeType.Reward})}`">
                        <text class="label">打赏收入</text>
                        <text class="value">{{myWallet.rewardIncome}}</text>
                    </navigator>
                    <navigator class="expertConsultingIncome" :url="`/packages/agent-side/finance/income-detail/index?${qs.stringify({tradeType: TradeType.OneToOneExpertConsultation})}`">
                        <text class="label">1V1专家咨询</text>
                        <text class="value">{{myWallet.expertConsultingIncome}}</text>
                    </navigator>
                </view>
                <view class="expenditureDetail" v-show="!isIncomeActive">
                    <ExpenditureRecordItem v-for="(expenditure, index) in myWallet.expenditures" :key="index" :expenditure="expenditure" />
                </view>
            </view>
        </scroll-view>
    </view>
</template>

<style scoped>
.assetsDetail {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: url("./expenditureBackground.png") no-repeat top center / cover;
}

.assetsDetail.incomeActive {
    background: url("./incomeBackground.png") no-repeat top center / cover;
}

.filterTabs {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 30rpx;
    z-index: 1;
}

.filterTime {
    color: white;
    font-size: 32rpx;
    display: flex;
    align-items: center;
    column-gap: 4rpx;
}

.filterTime::after {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: url("./down.svg") no-repeat center / contain;
}

.tabBar {
    transform: translateX(-58rpx);
}

.tab {
    display: inline-block;
    width: 214rpx;
    text-align: center;
    height: 64rpx;
    line-height: 64rpx;
    color: rgba(255, 255, 255, 1);
    font-size: 32rpx;
    position: relative;
}

.tab:not(:first-child) {
    margin-left: -46rpx;
}

.tab.active {
    color: rgba(6, 20, 37, 0.80);
    font-weight: bold;
}

.tab.active::after {
    content: '';
    display: inline-block;
    position: absolute;
    left: 94rpx;
    right: 94rpx;
    bottom: -8rpx;
    height: 8rpx;
    background-color: #06C6D6;
    border-radius: 200rpx;

}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.main {
    height: 100%;
    padding: 32rpx 32rpx calc(env(safe-area-inset-bottom) + 32rpx) 32rpx;
    box-sizing: border-box;
    overflow-y: auto;
    z-index: 1;
}

.rewardIncome,
.expertConsultingIncome {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 30rpx 0;
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.8);
}

.label,
.value{
    display: flex;
    align-items: center;
}

.label {
    column-gap: 12rpx;
}

.value {
    column-gap: 8rpx;
}

.rewardIncome .label::before,
.expertConsultingIncome .label::before {
    content: '';
    display: inline-block;
    width: 64rpx;
    height: 64rpx;
}

.rewardIncome .label::before {
    background: url("./rewardIncome.svg") no-repeat center / contain;
}

.expertConsultingIncome .label::before {
    background: url("./expertConsultingIncome.svg") no-repeat center / contain;
}

.value::after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./right.svg") no-repeat center /contain;
}
</style>
