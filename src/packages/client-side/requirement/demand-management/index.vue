<script setup lang="ts">
import { ref } from 'vue'
import { fetchDemandPageList } from "@/services/client/index"
import {type DemandChildren} from "@/types/client/http"
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import { onShow } from "@dcloudio/uni-app"
import DemandItem from "@/packages/client-side/requirement/components/DemandItem/DemandItem.vue";


const demandList = ref<DemandChildren[]>([])
const isEmptyStatus = ref<boolean>()

onShow(async() => {
    await refreshData()
})

const refreshData = async () => {
    const { isEmpty, demands } = await fetchDemandPageList()
    demandList.value = demands
    isEmptyStatus.value = isEmpty
}

</script>

<template>
    <view class="demandItemContainer">
        <NavigationBar hue="black">需求管理</NavigationBar>
        <scroll-view class="main" scroll-y enable-back-to-top>
            <DemandItem
                v-for="(item, index) in demandList"
                :key="index"
                :demand="item"
                :index="index"
                @deleted="refreshData"
            />
            <view class="isEmpty" v-if="!!isEmptyStatus">暂无内容</view>
        </scroll-view>
    </view>
</template>

<style scoped>
.demandItemContainer {
    display: flex;
    flex-direction: column;
    height: 100vh;
    background: #f6f7fa;
}
.main {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 24rpx;
}
.isEmpty {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 20rpx;
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44px;
    margin: 500rpx auto 0;
}
.isEmpty::before {
    content: '';
    width: 296rpx;
    height: 200rpx;
    flex-shrink: 0;
    background: url("./isEmpty.svg") no-repeat center / contain;
}
</style>