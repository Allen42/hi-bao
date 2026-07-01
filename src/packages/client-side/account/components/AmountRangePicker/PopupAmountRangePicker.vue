<script setup lang="ts">
import {computed, ref} from 'vue'
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import AmountPicker from "@/packages/client-side/account/components/AmountRangePicker/AmountPicker.vue";
withDefaults(defineProps<{
    title: string
    fields?: 'thousandUnit' | 'tenThousandUnit'
}>(), {fields: 'tenThousandUnit'})
const slideUp = ref<InstanceType<typeof SlideUp>>()
const floorAmount = ref({amount: '0', unit: '万'})
const upperAmount = ref({amount: '0', unit: '万'})

const validation = computed(() => {
    return ![floorAmount.value, upperAmount.value].some(({amount}) => Number(amount) === 0) &&
        Number(normalizedToTenThousandUnit(floorAmount.value.amount, floorAmount.value.unit))
        < Number(normalizedToTenThousandUnit(upperAmount.value.amount, upperAmount.value.unit))
})

const show = (amountRange: string) => {
    if(amountRange !== ''){
        const amountInfos = amountRange.slice(0, -1).split('-').map(amount => {
            const isThousands = Number(amount) < 1
            return {amount: isThousands ? String(Number(amount) * 10) : amount, unit: isThousands ? '千' : '万'}
        })
        floorAmount.value = amountInfos[0] || {amount: '0', unit: '万'}
        upperAmount.value = amountInfos[1] || {amount: '0', unit: '万'}
    }
    return slideUp.value?.show()
}

const confirm = () => {
    const range = [floorAmount.value, upperAmount.value].map(({amount, unit}) => Number(normalizedToTenThousandUnit(amount, unit)))
    slideUp.value?.hide(range.join('-') + '万')
}

const normalizedToTenThousandUnit = (amount: string, unit: string) => unit === '千' ? String(Number(amount) / 10) : amount

defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp">
        <view class="popupAmountRangePicker">
            <view class="header">
                <view class="title">{{ title }}</view>
                <view class="subhead">选择一个区间</view>
                <view class="close" @click="slideUp?.hide()"/>
            </view>
            <view class="main">
                <view class="unitTips" v-if="fields === 'tenThousandUnit'">
                    <text class="unitTipsText">选择一个区间，单位：万元</text>
                </view>
                <view class="amountRangePicker">
                    <AmountPicker class="floorAmountPicker" v-model="floorAmount" :fields="fields"/>
                    <AmountPicker class="upperAmountPicker" v-model="upperAmount" :fields="fields"/>
                </view>
            </view>
            <view class="footer">
                <StyledButton class="cancel" size="large" type="text" block @click="slideUp?.hide()">取消</StyledButton>
                <StyledButton class="confirm" size="large" type="text" block @click="confirm" :disabled="!validation">保存</StyledButton>
            </view>
        </view>
    </SlideUp>
</template>

<style scoped>
.popupAmountRangePicker {
    display: flex;
    flex-direction: column;
    padding-bottom: env(safe-area-inset-bottom);
    background-color: #fff;
    border-radius: 32rpx 32rpx 0 0;
}
.header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 108rpx;
    padding-right: 24rpx;
    box-sizing: border-box;
}
.title {
    display: flex;
    align-items: center;
    column-gap: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
}
.title::before {
    content: '';
    display: inline-block;
    width: 10rpx;
    height: 38rpx;
    background-color: #06C6D6;
    border-radius: 0 8rpx 8rpx 0;
}
.subhead {
    color: rgba(6, 24, 37, 0.60);
    font-size: 32rpx;
    line-height: 48rpx;
}
.close {
    width: 48rpx;
    height: 48rpx;
    background: url("./close.svg") no-repeat center / contain;
}
.main {
    padding: 16rpx 40rpx;
    width: 100%;
    box-sizing: border-box;
}
.amountRangePicker {
    position: relative;
    display: flex;
    column-gap: 36rpx;
    align-items: center;
    width: 100%;
}
.amountRangePicker::before {
    content: '-';
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    height: 112rpx;
    bottom: 115rpx;
    z-index: 1;
    color: rgba(6, 20, 37, 0.80);
    text-align: center;
    font-size: 32rpx;
    font-weight: bold;
    line-height: 112rpx;
}
.amountRangePicker::after {
    content: '';
    position: absolute;
    bottom: 115rpx;
    z-index: 1;
    display: block;
    width: 100%;
    height: 112rpx;
    border-radius: 12rpx;
    background: rgba(157, 185, 201, 0.15);
    pointer-events: none;
}
.unitTips {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    height: 56rpx;
    margin-bottom: 16rpx;
}
.unitTipsText {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
.upperAmountPicker,
.floorAmountPicker {
    flex: 1;
}
.footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 108rpx;
    padding: 0 40rpx 20rpx 40rpx;
    box-sizing: border-box;
}
.footer:before {
    content: '';
    order: 0;
    width: 1rpx;
    height: 40rpx;
    background: rgba(6, 28, 37, 0.08);
    box-sizing: border-box;
}
.cancel,
.confirm {
    flex: 1;
}
.cancel {
    order: -1;
}
.cancel.cancel :deep(button) {
    font-weight: normal;
}
.confirm.confirm :deep(button) {
    color: #06C6D6;
}
</style>
