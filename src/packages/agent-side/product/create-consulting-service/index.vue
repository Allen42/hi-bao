<script setup lang="ts">
import {onLoad} from "@dcloudio/uni-app";
import {computed, getCurrentInstance, reactive, ref} from "vue";
import {createOneOnOneCelebrityConsultationService, fetchAgentAccountType} from "@/services/agent";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import SingleMediaChooser from "@/components/SingleMediaChooser/SingleMediaChooser.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import StyledCheckbox from "@/components/StyledCheckbox/StyledCheckbox.vue";
import numeral from "numeral";

const instance = getCurrentInstance()?.proxy as any as {getOpenerEventChannel(): UniNamespace.EventChannel}
const eventChannel = instance.getOpenerEventChannel()
const isModifying = ref(false)
const isFocus = ref(false)
const form = reactive<Parameters<typeof createOneOnOneCelebrityConsultationService>[0]>({
    servicePrice: 0, servicePicture: '', isFreeForLimitedTime: false
})
const isFormValid = computed(() => {
    const {servicePrice, servicePicture, isFreeForLimitedTime} = form
    return Boolean(servicePicture) && (servicePrice > 0 || isFreeForLimitedTime)
})

const servicePriceText = computed(() => Boolean(form.servicePrice) ? numeral(form.servicePrice).format('0.00') : '0.00')

const submit = wrapWithErrorMessage(async () => {
    await wrapWithLoadingPrompt(createOneOnOneCelebrityConsultationService)(form)
    await uni.showToast({title: '创建成功', mask: true})
    await uni.navigateBack()
    eventChannel.emit('createdStarAgentConsultationProduct')
})

const modifyPrice = () => {
    isModifying.value = true
    isFocus.value = true
}

const completeModify = () => {
    isModifying.value = false
    isFocus.value = false
}

onLoad(wrapWithLoadingPrompt(async () => {
    const {isSuperMember} = await fetchAgentAccountType()
    if(!isSuperMember) await uni.redirectTo({url: '/packages/agent-side/account/membership-activation/index'})
}))
</script>

<template>
    <view class="createConsultingService">
        <view class="main">
            <SingleMediaChooser label="推荐位展示图片" v-model="form.servicePicture" />
            <view class="servicePricing">
                <text class="label">咨询服务定价</text>
                <view class="operates">
                    <view :class="['price', {highlight: Number(form.servicePrice) > 0 && !isModifying}]">
                        <text class="servicePriceText" @click="modifyPrice" v-show="!isModifying">{{servicePriceText}}</text>
                        <input class="value" :focus="isFocus" type="digit" v-show="isModifying" v-model="form.servicePrice" @blur="completeModify"/>
                    </view>
                    <StyledCheckbox size="small" v-model="form.isFreeForLimitedTime">
                        <text class="freeForLimitedTime">限时免费</text>
                    </StyledCheckbox>
                </view>
            </view>
        </view>
        <view class="footer">
            <StyledButton class="save" size="large" type="primary" block :disabled="!isFormValid" @click="submit">保存</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.createConsultingService {
    display: flex;
    flex-direction: column;
    height: 100%;
    box-sizing: border-box;
    background: #F6F7FA;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.main {
    flex: 1;
    display: flex;
    flex-direction: column;
    row-gap: 20rpx;
    padding: 20rpx;
}

.servicePricing {
    padding: 30rpx 24rpx;
    border-radius: 20rpx;
    background-color: white;
    display: flex;
    justify-content: space-between;
    align-items: center;
    white-space: nowrap;
}

.label {
    font-size: 32rpx;
}

.operates {
    display: flex;
    align-items: center;
    column-gap: 16rpx;
}

.operates::before {
    content: '';
    display: inline-block;
    width: 1rpx;
    height: 24rpx;
    background-color: rgba(6, 26, 37, 0.20);
}

.servicePriceText {
    color: rgba(6, 26, 37, 0.20);
    font-size: 32rpx;
    line-height: 48rpx;
}

.price.highlight .servicePriceText {
    color: #E79D15;
}

.price {
    order: -1;
    margin-left: 30rpx;
    font-size: 32rpx;
    text-align: right;
    display: flex;
    align-items: center;
    color: rgba(6, 26, 37, 0.20);
}

.price[hidden] {
    display: none;
}

.price::before {
    content: '￥';
    display: inline-block;
}

.price.highlight::before {
    color: #E79D15;
}

.value {
    max-width: 160rpx;
}

.save {
    margin-top: auto;
}

.freeForLimitedTime {
    font-size: 24rpx;
    color: rgba(6, 24, 37, 0.40);
}

.footer {
    padding: 24rpx 24rpx calc(env(safe-area-inset-bottom) + 24rpx) 24rpx;
    background-color: #fff;
}
</style>
