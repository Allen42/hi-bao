<script setup lang="ts">
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";

defineProps<{
    demandId: string
}>()


const back = async () => {
    try {
        const templateIds = ['2HG3JmLZcwfbJ7vNU-2Uvk3pzRWSmo3NVddEvjvFiDw']
        await wrapWithAuthorizationPrompt(async () =>
            new Promise<UniApp.RequestSubscribeMessageSuccessCallbackResult>((resolve, reject) =>
                uni.requestSubscribeMessage({
                    tmplIds: templateIds,
                    success: resolve,
                    fail: reject
                })
            )
        )();
        await uni.navigateBack()
    }catch (error) {
        console.error(error)
        await uni.navigateBack()
    }
}
</script>

<template>
    <view class="questionnaireCompleted">
        <image class="completedQuestionnaire" src="./completedQuestionnaire.png" />
        <text class="title">{{demandId ? '修改' : '发布'}}需求成功</text>
        <text class="instructions">系统将会尽快给你匹配专业的代理人\n与你沟通</text>
        <StyledButton class="complete" type="default" block @click="back">好的</StyledButton>
    </view>
</template>

<style scoped>
.questionnaireCompleted {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    margin-top: 154rpx;
}
.completedQuestionnaire {
    width: 194rpx;
    height: 206rpx;
    margin-bottom: 64rpx;
}
.title {
    color: rgba(6, 20, 37, 0.80);
    text-align: center;
    font-size: 36rpx;
    font-weight: bold;
    line-height: 52rpx;
    margin-bottom: 16rpx;
}
.instructions {
    color: rgba(6, 24, 37, 0.60);
    text-align: center;
    font-size: 28rpx;
    line-height: 44rpx;
    margin-bottom: 48rpx;
}
.complete.complete :deep(button) {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 104rpx;
    width: 640rpx;
    background: rgba(6, 198, 214, 0.15);
    color: #06C6D6;
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    border-radius: 99rpx

}
</style>
