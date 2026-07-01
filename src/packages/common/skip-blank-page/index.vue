<script setup lang="ts">
import {computed, onMounted, ref} from "vue";
import PopupContainer from "@/components/PopupContainer/PopupContainer.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const props = defineProps<{
    path: string | null
}>()
const popupContainer = ref<InstanceType<typeof PopupContainer>>()

const appId = computed(() => {
    if(props.path === null) return null
    return import.meta.env.VITE_WECHAT_MINI_PROGRAM_APP_ID_OF_ANOTHER_SIDE
})

const targetMiniProgramName = computed(() => {
    if(props.path === null) return null
    return import.meta.env.VITE_WECHAT_MINI_PROGRAM_PROJECT_NAME_OF_ANOTHER_SIDE
})

const confirm = wrapWithErrorMessage(async () => {
    const {path} = props
    if(!appId.value || !path) return
    const {miniProgram: {envVersion}} = uni.getAccountInfoSync()
    await uni.navigateToMiniProgram({appId: appId.value!, path, envVersion})
    popupContainer.value?.hide()
    cancel()
})

const cancel = () => uni.exitMiniProgram()

onMounted(async () => {
    await popupContainer.value?.show()
})

</script>

<template>
    <PopupContainer ref="popupContainer" :closable="false">
        <view class="navigateToMiniProgram">
            <view class="tips">是否跳转到{{targetMiniProgramName}}小程序?</view>
            <view class="operation">
                <StyledButton class="confirm" type="primary" block @click="confirm">确定</StyledButton>
                <StyledButton class="cancel" type="secondary" block @click="cancel">取消</StyledButton>
            </view>
        </view>
    </PopupContainer>
</template>

<style scoped>
.navigateToMiniProgram {
    position: relative;
    width: 550rpx;
    height: 300rpx;
    box-sizing: border-box;
    border-radius: 60rpx;
    padding: 59rpx 69rpx 33rpx 69rpx;
    background: linear-gradient(180deg, #D7ECFF 0%, #FFF 100%);
    box-shadow: 0 8rpx 4rpx 0 rgba(255, 255, 255, 0.70) inset;
}

.tips {
    color: #061225;
    font-size: 36rpx;
    font-weight: bold;
    line-height: 68rpx;
    margin-bottom: 40rpx;
}
.operation {
    display: flex;
    column-gap: 30rpx;
}
.confirm,
.cancel {
    flex: 1;
}
</style>
