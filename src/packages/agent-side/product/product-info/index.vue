<script setup lang="ts">
import { onMounted, ref } from 'vue';
import {fetchProductInfo} from "@/services/agent";

const props = defineProps<{
    title: string;
    productId: string;
}>();

const detailInfo = ref()

onMounted( async () => {
    const { insuranceLiability, riskAdvisory} = await fetchProductInfo(props.productId)
    const navTitle = decodeURIComponent(props.title)
    detailInfo.value = navTitle === '保险责任' ? insuranceLiability : riskAdvisory
    await uni.setNavigationBarTitle({
        title: navTitle
    })
});
</script>

<template>
    <view class="detailPage">
        <scroll-view class="contentScroll" scroll-y>
            <view class="contentWrapper">
                <text class="contentText">{{ detailInfo }}</text>
            </view>
        </scroll-view>
    </view>
</template>

<style scoped>
.detailPage {
    height: 100vh;
    background-color: #f6f7fa;
    display: flex;
    flex-direction: column;
}

.contentScroll {
    flex: 1;
    overflow: hidden;
}

.contentWrapper {
    width: 100%;
    padding: 40rpx;
    box-sizing: border-box;
    background: #fff;
    margin-top: 20rpx;
}

.contentText {
    color: rgba(6, 20, 37, 0.80);
    text-align: justify;
    font-size: 32rpx;
    line-height: 48rpx;
}
</style>