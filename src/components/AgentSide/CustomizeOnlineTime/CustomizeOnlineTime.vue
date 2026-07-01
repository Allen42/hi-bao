<script setup lang="ts">
import {onMounted, reactive, ref} from "vue"
import PopupTimeRangePicker from "@/components/PopupTimeRangePicker/PopupTimeRangePicker.vue";
import {fetchNearbyUnreceivedRequirements, updateCustomizeOnlineTime} from "@/services/agent";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const popupTimeRangePicker = ref<InstanceType<typeof PopupTimeRangePicker>>()
const nearbyUnreceivedRequirements = reactive<Partial<Awaited<ReturnType<typeof fetchNearbyUnreceivedRequirements>>>>({})

const onClick = wrapWithErrorMessage(async () => {
    const timeRange = await popupTimeRangePicker.value?.show(nearbyUnreceivedRequirements.timeRange)
    if (!timeRange) return
    await updateCustomizeOnlineTime(timeRange)
    Object.assign(nearbyUnreceivedRequirements, {timeRange})
    await uni.showToast({title: '更新成功'})
})

onMounted(wrapWithErrorMessage(async () => {
    Object.assign(nearbyUnreceivedRequirements, await fetchNearbyUnreceivedRequirements())
}))
</script>

<template>
    <button class="customizeOnlineTime" @click="onClick">定时\n上线</button>
    <PopupTimeRangePicker ref="popupTimeRangePicker" title="自定义上线时间" />
</template>

<style scoped>
.customizeOnlineTime {
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
    justify-content: center;
    align-items: center;
    text-align: center;
    color: rgba(6, 20, 37, 0.80);
    font-size: 20rpx;
    line-height: 26rpx;
    white-space: pre;
}

.customizeOnlineTime::before {
    content: '';
    display: inline-block;
    width: 42rpx;
    height: 42rpx;
    background: url("./customizeOnlineTime.svg") no-repeat center / contain;
}
</style>