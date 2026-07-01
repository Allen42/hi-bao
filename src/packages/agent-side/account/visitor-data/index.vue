<script setup lang="ts">
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue'
import Tabs from "@/components/Tabs/Tabs.vue";
import VisitorDataByDate from "@/packages/agent-side/account/components/VisitorDataByDate/VisitorDataByDate.vue";
import VisitorDataByWeek from "@/packages/agent-side/account/components/VisitorDataByWeek/VisitorDataByWeek.vue";
import VisitorDataByMonth from "@/packages/agent-side/account/components/VisitorDataByMonth/VisitorDataByMonth.vue";
</script>

<template>
    <view class="visitorData">
        <NavigationBar>访客数据</NavigationBar>
        <view class="main">
            <Tabs>
                <view class="wrapper">
                    <view class="title">
                        <text class="visitDateTitle">访问日期</text>
                        <text class="visitorCountTitle">访问人数（个）</text>
                    </view>
                    <view class="content">
                        <VisitorDataByDate />
                        <VisitorDataByWeek />
                        <VisitorDataByMonth />
                    </view>
                </view>
            </Tabs>
        </view>
    </view>
</template>

<style scoped>
.visitorData {
    height: 100%;
    background: linear-gradient(180deg, #E5F9FF 0%, #FFF 18.99%), #FFF;
    display: flex;
    flex-direction: column;
}

.main {
    padding-top: 16rpx;
    display: flex;
    flex-direction: column;
    row-gap: 36rpx;
    flex: 1;
    overflow: hidden;
}

.title {
    padding: 16rpx 32rpx;
    border-radius: 20rpx;
    background: rgba(6, 26, 37, 0.03);
    display: flex;
    justify-content: space-between;
    color: rgba(6, 20, 37, 0.60);
    font-size: 28rpx;
    line-height: 44rpx;
    margin: 0 32rpx;
}

.visitorCountTitle {
    width: 200rpx;
    text-align: center;
}

.visitDateTitle {
    flex: 1;
}

.wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.content {
    flex: 1;
    overflow: hidden;
}
</style>