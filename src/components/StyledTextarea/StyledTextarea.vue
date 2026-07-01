<script setup lang="ts">
import type {
    TextareaOnBlurEvent,
    TextareaOnConfirmEvent,
    TextareaOnFocusEvent, TextareaOnKeyboardheightchangeEvent,
    TextareaProps
} from '@uni-helper/uni-app-types'

const modelValue = defineModel<string>()
defineProps<{
    label: string
    placeholder?: TextareaProps['placeholder']
    required?: boolean
    disabled?: TextareaProps['disabled']
    maxlength?: TextareaProps['maxlength']
    autoHeight?: TextareaProps['autoHeight']
    tips?: string
    confirmType?: TextareaProps['confirmType']
    showConfirmBar?: TextareaProps['showConfirmBar']
    confirmHold?: TextareaProps['confirmHold']
    cursorSpacing?: TextareaProps['cursorSpacing']
}>()
defineEmits<{
    focus: [event: TextareaOnFocusEvent]
    blur: [event: TextareaOnBlurEvent]
    confirm: [event: TextareaOnConfirmEvent]
    keyboardheightchange: [event: TextareaOnKeyboardheightchangeEvent]
}>()
</script>

<template>
    <view :class="['styledTextarea', {required}]">
        <view class="header">
            <view class="label">{{label}}</view>
            <view class="tips" :hidden="!tips">{{tips}}</view>
        </view>
        <view class="main">
            <textarea
                class="textarea" :placeholder="placeholder" pla :disabled="disabled" :maxlength="maxlength" :auto-height="autoHeight"
                :confirm-type="confirmType" :show-confirm-bar="showConfirmBar" :confirm-hold="confirmHold" :cursor-spacing="cursorSpacing"
                @focus="$emit('focus', $event)" @blur="$emit('blur', $event)" @confirm="$emit('confirm', $event)"
                @keyboardheightchange="$emit('keyboardheightchange', $event)" v-model="modelValue"
            />
        </view>
    </view>
</template>

<style scoped>
.styledTextarea {
    background: white;
    border-radius: 20rpx;
    padding: 30rpx 24rpx;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.label {
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 48rpx;
}

.tips {
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.tips[hidden] {
    display: none;
}

.tips::after {
    content: '';
    display: inline-block;
    width: 24rpx;
    height: 24rpx;
    background: url("./info.svg") center / contain no-repeat;
}

.styledTextarea.required .label::before {
    content: '*';
    color: #CC4242;
}

.main {

}

.styledTextarea.required .main {
    padding-left: 14rpx;
}

.textarea {
    width: 100%;
    min-height: 200rpx;
    box-sizing: border-box;
    padding: 16rpx;
    border-radius: 12rpx;
    background: rgba(157, 185, 201, 0.15);
    font-size: 28rpx;
    line-height: 36rpx;
    color: rgba(6, 20, 37, 0.80);
}

.textarea:deep(.textarea-placeholder) {
    color: rgba(6, 26, 37, 0.20);
}
</style>