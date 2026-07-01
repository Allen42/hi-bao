<script setup lang="ts">
import PopupContainer from "@/components/PopupContainer/PopupContainer.vue";
import {computed, ref} from "vue";
import {UserType} from "@/types/common";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";

const props = defineProps<{
    userType: UserType
}>()

const popupContainer = ref<InstanceType<typeof PopupContainer>>()

const show = async () => {
    await popupContainer.value?.show()

}

const confirm = async () => {
    try {
        const templateIds = ['df2wbXQlictgfh7JlPSofLCI4kuvsagWQSoLfsmZML0']
        await wrapWithAuthorizationPrompt(async () =>
            new Promise<UniApp.RequestSubscribeMessageSuccessCallbackResult>((resolve, reject) =>
                uni.requestSubscribeMessage({
                    tmplIds: templateIds,
                    success: resolve,
                    fail: reject
                })
            )
        )();
        popupContainer.value?.hide();
        await uni.redirectTo({url: '/packages/agent-side/account/membership-center/index'})
    } catch (error) {
        console.error('订阅消息失败:', error);
        popupContainer.value?.hide();
        await uni.redirectTo({url: '/packages/agent-side/account/membership-center/index'})
    }
}

const userTypeStatus = computed(() => {
    switch (props.userType) {
        case UserType.BasicMember:
            return {className: 'basicMember', text: '初级会员'}
        case UserType.AdvancedMember:
            return {className: 'advancedMember', text: '高级会员'}
        case UserType.SuperMember:
            return {className: 'superMember', text: '超级会员'}
        default:
            return {className: 'basicMember', text: '会员'}
    }
})

defineExpose({show})
</script>

<template>
    <PopupContainer ref="popupContainer" class="popupContainer">
        <view class="successfulActivation">
            <view :class="['title', userTypeStatus.className]">开通成功</view>
            <view class="content">已开通{{userTypeStatus.text}}，享五大会员权益</view>
            <view class="activationButton" @click="confirm">确定</view>
        </view>
    </PopupContainer>
</template>

<style scoped>
.popupContainer{
    position: absolute;
}
.successfulActivation {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 600rpx;
    height: 573rpx;
    flex-shrink: 0;
    border-radius: 60rpx;
    background: linear-gradient(180deg, #D7ECFF 0%, #FFF 100%);
    box-shadow: 0 8rpx 4rpx 0 rgba(255, 255, 255, 0.70) inset;
    padding: 0 60rpx 60rpx;
    box-sizing: border-box;
}
.successfulActivation::after {
    content: "";
    position: absolute;
    width: 96rpx;
    height: 96rpx;
    top: -78rpx;
    right: -50rpx;
    background: url("./stars.svg") no-repeat center / contain;
}
.title {
    color: #061225;
    font-size: 40rpx;
    font-weight: bold;
    margin-bottom: 36rpx;
    display: flex;
    flex-direction: column;
    gap: 28rpx;
    align-items: center;
}
.basicMember:before,
.advancedMember:before,
.superMember:before {
    content: '';
    width: 160rpx;
    height: 200rpx;
    flex-shrink: 0;
    background: no-repeat center / contain;
}

.basicMember:before {
    background-image: url("./basicMember.svg");
}

.advancedMember:before {
    background-image: url("./advancedMember.svg");
}

.superMember:before {
    background-image: url("./superMember.svg");
}

.content {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
    margin-bottom: 48rpx;
}

.activationButton {
    width: 480rpx;
    height: 104rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 99rpx;
    background: linear-gradient(90deg, #04D7E9 0%, #00AAF2 100%);
    color: #fff;
    font-size: 32rpx;
    line-height: 48rpx;
    font-weight: bold;
}
</style>