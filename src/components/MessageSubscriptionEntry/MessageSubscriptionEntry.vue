<script setup lang="ts">
import {ref, onMounted} from "vue";
import {fetchOfficialAccountInfo} from '@/services/common'
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const visible = ref(true)
defineProps<{
    url: string
}>()
const userSideType = import.meta.env.VITE_APPLICATION_USER_SIDE_TYPE

onMounted(wrapWithErrorMessage(async () => {
    const isSubscribed = await fetchOfficialAccountInfo()
    visible.value = !isSubscribed
}))
</script>

<template>
    <navigator v-if="visible" :class="['messageSubscriptionEntry', userSideType]" :url="url">
        <view class="wrapper">
            关注【Hi小苔花】服务号，及时接收最新消息
        </view>
    </navigator>
</template>

<style scoped>
.messageSubscriptionEntry {
    margin: 0 32rpx;
}

.wrapper {
    width: 686rpx;
    height: 68rpx;
    display: flex;
    align-items: center;
    border-radius: 20rpx;
    padding: 0 28rpx;
    box-sizing: border-box;
    border: 2rpx solid white;
    background: #FFFFE0;
    font-size: 26rpx;
    color: rgba(37, 30, 6, 0.80);
}

.wrapper::before {
    content: '';
    display: inline-block;
    width: 32rpx;
    height: 32rpx;
    background: center / contain no-repeat;
    margin-right: 8rpx;
}

.messageSubscriptionEntry.clientSide .wrapper::before {
    background-image: url("./logo.svg");
}

.messageSubscriptionEntry.agentSide .wrapper::before {
    background-image: url("./logo.svg");
}

.wrapper::after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./arrow.svg") center / contain no-repeat;
    margin-left: auto;
}
</style>