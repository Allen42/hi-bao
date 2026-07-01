<script setup lang="ts">
import {computed, ref} from 'vue'
import {type DemandChildren} from "@/types/client/http"
import {deleteUserDemand} from "@/services/client/index"
import PopupDemandDelete from "@/packages/client-side/requirement/components/PopupDemandDelete/PopupDemandDelete.vue";

const props = defineProps<{
    demand: DemandChildren
    index: number
}>()

const emit = defineEmits<{
    (e: 'deleted'): void
}>()

const popupDemandDelete = ref<InstanceType<typeof PopupDemandDelete>>()

const stageStatus = computed(() => {
    switch (props.demand.demandStatus) {
        case 1:
            return {text: '努力寻找代理人中~', className: 'waiting'};
        case 2:
            return {text: '代理人接单啦！', className: 'start'}
        case 3:
            return {text: '与代理人沟通中~', className: 'underway'}
        case 4:
            return {text: '交易关闭', className: 'ending'}
        case 5:
            return {text: '交易成功！', className: 'success'}
    }
})

const deleteDemand = async () => {
    popupDemandDelete.value?.show()
}

const editDemand = async () => {
    await uni.navigateTo({url: `/packages/client-side/requirement/requirement-submit/index?demandId=${props.demand.demandId}`})
}

const handleDeleteDemand = async () => {
    await deleteUserDemand({demandId: props.demand?.demandId})
    await popupDemandDelete.value?.cancel()
    await uni.showToast({title: '删除成功', icon: 'success'})
    emit('deleted')
}

const jumpToTop = async () => {
    await uni.navigateTo({url: '/packages/client-side/requirement/star-agents/index'})
}
</script>

<template>
    <view class="demand">
        <view class="header">
            <view class="insureType">{{ demand.index}}. {{ demand.insuranceType }}</view>
            <view :class="['demandStatus', stageStatus.className]">{{ stageStatus.text }}</view>
        </view>
        <view class="content">
            <view>保障对象：{{demand.buyingFor}}</view>
            <view>发布时间：{{demand.publishTime}}</view>
            <view>保险预算：{{demand.occupation}}</view>
            <view>补充内容：{{demand.remark || '暂无'}}</view>
        </view>
        <view class="footer">
            <view class="delete" @click="deleteDemand">删除</view>
            <view class="edit" v-if="demand.demandStatus === 1" @click="editDemand">修改</view>
        </view>
        <view class="loading" v-if="demand.shouldNotify">
            <view class="tips"><text>等待时间长？\n您还可前往排行榜寻找代理人~</text></view>
            <view class="jumpToTop" @click="jumpToTop">前往排行榜</view>
        </view>
    </view>
    <PopupDemandDelete ref="popupDemandDelete" :on-delete-confirm="handleDeleteDemand"/>
</template>

<style scoped>
.demand {
    position: relative;
    width: 702rpx;
    padding: 40rpx 32rpx;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
    background: #fff;
    border-radius: 20rpx;
    margin: 0 auto 24rpx;
    overflow: hidden;
}

.demand::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 8rpx;
    opacity: 0.5;
    background: #06C6D6;
}

.header {
    width: 100%;
    height: 64rpx;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    border-bottom: 1rpx solid rgba(6, 28, 37, 0.08);
}

.insureType {
    color: #061225;
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    max-width: 400rpx;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.demandStatus {
    font-size: 24rpx;
    line-height: 36rpx;
    display: flex;
    align-items: center;
    column-gap: 16rpx;
}

.waiting {
    color: #F4992E;
}

.start,
.success {
    color: #03CB77;
}

.underway {
    color: #1C8AD9;
}

.ending {
    color: rgba(6, 24, 37, 0.40);
}

.waiting:before,
.start:before,
.underway:before,
.ending:before,
.success:before{
    content: '';
    display: inline-block;
    width: 10rpx;
    height: 10rpx;
    border-radius: 50%;
    flex-shrink: 0;
}

.waiting:before {
    background: #F4992E;
}

.start:before,
.success:before {
    background: #03CB77;
}

.underway:before {
    background: #1C8AD9;
}

.ending:before {
    background: rgba(6, 24, 37, 0.40);
}

.content {
    width: 100%;
    padding: 12rpx 0;
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}

.footer {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.delete {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.delete::before,
.edit::before {
    content: '';
    width: 36rpx;
    height: 36rpx;
    flex-shrink: 0;
}

.delete::before {
    background: url("./delete.svg") no-repeat center / contain;
}

.edit {
    width: 180rpx;
    height: 72rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    column-gap: 8rpx;
    color: #FFF;
    font-size: 28rpx;
    line-height: 44rpx;
    border-radius: 99rpx;
    background: #06C6D6;
}

.edit::before {
    background: url("./edit.svg") no-repeat center / contain;
}

.loading {
    width: 100%;
    padding: 16rpx 24rpx;
    box-sizing: border-box;
    margin-top: 16rpx;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    border-radius: 20rpx;
    background: #FFFFE0;
}

.tips {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}

.jumpToTop {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 12rpx;
    color: #06C6D6;
    font-size: 28rpx;
    line-height: 44rpx;
}

.jumpToTop::after {
    content: "";
    width: 28rpx;
    height: 28rpx;
    flex-shrink: 0;
    background: url("./arrow.svg") no-repeat center / contain;
}
</style>