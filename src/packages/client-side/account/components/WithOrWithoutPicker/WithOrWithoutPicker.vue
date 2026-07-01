<script setup lang="ts">
import {computed, ref} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";

const slideUp = ref<InstanceType<typeof SlideUp>>()

const show = async () => {
    const selectedValue = await slideUp.value?.show()
    if(!selectedValue) return
    modelValue.value = selectedValue
}

const modelValue = defineModel<string>()
withDefaults(defineProps<{
    label: string
    tip?: string
    placeholder?: string
}>(), {
    placeholder: '请选择'
})

const isEmpty = computed(() => !Boolean(modelValue.value))
</script>

<template>
    <view :class="['withOrWithoutPicker', {empty: isEmpty}]" @click="show">
        <view class="label">
            <text class="labelText">{{ label }}</text>
            <text class="tipText" v-if="tip">{{ tip }}</text>
        </view>
        <view class="value">{{isEmpty ? '请选择' : modelValue}}</view>
    </view>
    <SlideUp ref="slideUp">
        <PopupPanel :title="label" @close="slideUp?.hide()">
            <view class="operates">
                <StyledButton class="with" type="text" block size="large" @click="slideUp?.hide('有')">有</StyledButton>
                <StyledButton class="without" type="text" block size="large" @click="slideUp?.hide('无')">无</StyledButton>
            </view>
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>
.withOrWithoutPicker {
    padding: 30rpx 24rpx;
    display: flex;
    justify-content: space-between;
}

.label {
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
}

.labelText {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}

.tipText {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}

.value {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.withOrWithoutPicker.empty .value {
    color: rgba(6, 26, 37, 0.20);
}

.value::after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./arrow.svg") center / contain no-repeat;
}

.operates {
    display: flex;
    flex-direction: column;
    padding-bottom: 40rpx;
}

.with {
    position: relative;
}

.with.with :deep(button) {
    color: #06C6D6;
}

.with.with :deep(button),
.without.without :deep(button) {
    font-weight: normal;
}

.with::after {
    content: '';
    display: block;
    position: absolute;
    left: 40rpx;
    right: 40rpx;
    bottom: 0;
    height: 1rpx;
    background-color: rgba(6, 28, 37, 0.08);
}
</style>
