<script setup lang="ts">
import membershipData from './membershipPrivilegesData.json'
import {onMounted, reactive} from "vue";
import {fetchMembershipStatus} from "@/services/agent";

const membershipStatus = reactive<Pick<Awaited<ReturnType<typeof fetchMembershipStatus>>, 'isBasicMember' | 'isAdvancedMember' | 'isSuperMember'>>({
    isBasicMember: false,
    isAdvancedMember: false,
    isSuperMember: false
})

onMounted(async () => {
    Object.assign(membershipStatus, await fetchMembershipStatus())
})
</script>

<template>
    <view :class="['membershipPrivilegesForMembershipCenter', {
        basicMember: membershipStatus.isBasicMember,
        advancedMember: membershipStatus.isAdvancedMember,
        superMember: membershipStatus.isSuperMember
    }]">
        <view class="header">会员特权对比</view>
        <view class="table">
            <view class="tableHeader">
                <view class="cell" v-for="(cellData, index) in membershipData.headers" :key="index">
                    <text class="value">{{cellData}}</text>
                </view>
            </view>
            <view class="tableRow" v-for="(row, rowIndex) in membershipData.data" :key="rowIndex">
                <view class="cell" v-for="(cellData, index) in row" :key="index">
                    <view v-if="cellData === '√'" class="rightIcon" />
                    <text v-else class="value">{{ cellData }}</text>
                </view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.membershipPrivilegesForMembershipCenter {
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
}

.header {
    display: flex;
    align-items: center;
    column-gap: 4rpx;
    font-size: 28rpx;
    line-height: 44rpx;
    font-weight: bold;
    margin: 0 32rpx;
}

.table {
    margin: 0 32rpx;
}

.tableHeader,
.tableRow {
    width: 100%;
    display: grid;
    grid-template-columns: 208rpx repeat(3, 1fr);
}

.tableHeader .cell,
.tableRow .cell {
    padding: 20rpx;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    align-items: center;
    text-align: center;
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
    position: relative;
}

.tableHeader .cell {
    border: 1rpx solid #F3F3F3;
}

.tableRow .cell {
    border: solid #F3F3F3;
    border-width: 0 1rpx 1rpx;
}

.tableHeader .cell:first-child {
    border-top-left-radius: 20rpx;
}

.tableHeader .cell:last-child {
    border-top-right-radius: 20rpx;
}

.tableRow:last-child .cell:first-child {
    border-bottom-left-radius: 20rpx;
}

.tableRow:last-child .cell:last-child {
    border-bottom-right-radius: 20rpx;
}

.basicMember .tableHeader .cell:nth-child(2),
.basicMember .tableRow .cell:nth-child(2),
.advancedMember .tableHeader .cell:nth-child(3),
.advancedMember  .tableRow .cell:nth-child(3),
.superMember .tableHeader .cell:nth-child(4),
.superMember .tableRow .cell:nth-child(4) {
    color: #F4992E;
    border: none;
}

.basicMember .tableHeader .cell:nth-child(2),
.basicMember .tableRow .cell:nth-child(2) {
    color: #265090;
}

.superMember .tableHeader .cell:nth-child(4),
.superMember .tableRow .cell:nth-child(4) {
    color: #B89149;
}

.basicMember .tableHeader .cell:nth-child(2)::before,
.advancedMember .tableHeader .cell:nth-child(3)::before,
.superMember .tableHeader .cell:nth-child(4)::before {
    content: '';
    display: inline-block;
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 114%;
    background-color: #FDEDDD;
    border-radius: 20rpx 20rpx 0 0;
    border: solid #EEC392;
    border-width: 1rpx 1rpx 0;
    box-sizing: border-box;
}

.basicMember .tableHeader .cell:nth-child(2)::before {
    border: #92B1EE;
    background-color: #CBE4F7;
}

.superMember .tableHeader .cell:nth-child(4)::before {
    background-color: #FAE2CA;
}

.basicMember .tableRow .cell:nth-child(2),
.advancedMember  .tableRow .cell:nth-child(3),
.superMember .tableRow .cell:nth-child(4) {
    background-color: #FFF6EB;
    color: #F4992E;
    border: solid #EEC392;
    border-width: 0 1rpx;
}

.basicMember .tableRow .cell:nth-child(2) {
    border: #92B1EE;
    background-color: #EAF2F9;
    color: #265090;
}

.superMember .tableRow .cell:nth-child(4) {
    color: #B89149;
}

.basicMember .tableRow:last-child .cell:nth-child(2),
.advancedMember .tableRow:last-child .cell:nth-child(3),
.superMember .tableRow:last-child .cell:nth-child(4) {
    border: none;
}

.basicMember .tableRow:last-child .cell:nth-child(2)::before,
.advancedMember .tableRow:last-child .cell:nth-child(3)::before,
.superMember .tableRow:last-child .cell:nth-child(4)::before {
    content: '';
    display: inline-block;
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 114%;
    background-color: #FFF6EB;
    border: solid #EEC392;
    border-width: 0 1rpx 1rpx;
    border-radius: 0 0 20rpx 20rpx;
    box-sizing: border-box;
}

.basicMember .tableRow:last-child .cell:nth-child(2)::before {
    border: #92B1EE;
    background-color: #EAF2F9;
}

.tableHeader .cell {
    background-color: #F6F7FA;
}

.value {
    position: relative;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.rightIcon {
    display: inline-block;
    width: 19rpx;
    height: 12rpx;
    background: url("rightIcon.svg") no-repeat center / contain;
}

.basicMember .tableRow .cell:nth-child(2) .rightIcon {
    background-image: url("rightIconInBaseMember.svg");
}

.advancedMember .tableRow .cell:nth-child(3) .rightIcon {
    background-image: url("rightIconInAdvancedMember.svg");
}

.superMember .tableRow .cell:nth-child(4) .rightIcon {
    background-image: url("rightIconInSuperMember.svg");
}
</style>
