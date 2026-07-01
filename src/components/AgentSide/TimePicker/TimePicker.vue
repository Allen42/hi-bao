<script setup lang="ts">
import {computed, reactive, ref} from 'vue'
import SlideUp from "@/components/SlideUp/SlideUp.vue"
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import type {PickerViewOnChangeEvent} from '@uni-helper/uni-app-types'
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";

const slideUp = ref<InstanceType<typeof SlideUp>>()

const show = async () => {
    const confirm = await slideUp.value?.show()
    if (!confirm) return
    return {year: time.year, month: time.month}
}
const months = computed(() => {
    const isThisYear = time.year === new Date().getFullYear()
    return Array.from({ length: isThisYear ? new Date().getMonth() + 1 : 12 }, (_, i) => i + 1).reverse()
})
const years = Array.from({ length: new Date().getFullYear() - 1990 + 1 }, (_, i) => 1990 + i).reverse()
const time = reactive<{
    year: number
    month: number
}>({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1
})

const changeTime = (event: PickerViewOnChangeEvent) => {
    Object.assign(time, {
        year: years[event.detail.value[0]],
        month: months.value[event.detail.value[1]],
    })
}
defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp">
        <PopupPanel title="选择时间" isCloseIconHide>
            <view class="main">
                <picker-view class="pickerView" @change="changeTime" indicator-class="indicator" immediate-change>
                    <picker-view-column>
                        <view class="pickerItem" v-for="(year, index) in years" :key="index">{{year}}年</view>
                    </picker-view-column>
                    <picker-view-column>
                        <view class="pickerItem" v-for="(month, index) in months" :key="index">{{month}}月</view>
                    </picker-view-column>
                </picker-view>
            </view>
            <view class="operates">
                <StyledButton class="cancel" size="large" type="text" block @click="slideUp?.hide()">取消</StyledButton>
                <StyledButton class="confirm" size="large" type="text" block @click="slideUp?.hide(true)">确定</StyledButton>
            </view>
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>

.main {
    padding: 16rpx 40rpx;
    box-sizing: border-box;
}

.pickerView {
    position: relative;
    width: 100%;
    height: 268rpx;
    overflow: hidden;
    text-align: center;
}
.pickerView::before {
    content: '';
    display: block;
    width: 100%;
    height: 88rpx;
    border-radius: 12rpx;
    background: rgba(157, 185, 201, 0.15);
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 1;
    pointer-events: none;
}
.pickerView :deep(.indicator) {
    visibility: hidden;
    height: 88rpx;
}
.pickerView :deep(.indicator)::before,
.pickerView :deep(.indicator)::after {
    display: none;
}
.pickerView .pickerItem {
    font-size: 32rpx;
    font-weight: bold;
    color: rgba(6, 20, 37, 0.80);
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    line-height: 88rpx;
}
.operates {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 108rpx;
    padding: 0 40rpx 20rpx 40rpx;
    box-sizing: border-box;
}
.operates::before {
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
