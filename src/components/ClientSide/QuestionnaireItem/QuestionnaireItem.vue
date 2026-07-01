<script setup lang="ts">
import {ref, computed, watch} from 'vue'
import StyledRadio from "@/components/StyledRadio/StyledRadio.vue";
import StyledRadioGroup from "@/components/StyledRadio/StyledRadioGroup.vue";
import StyledLabel from "@/components/StyledLabel/StyledLabel.vue";

const props = defineProps<{
    step: number
    question: string
    options: string[]
    multiple?: boolean
}>()

const modelValue = defineModel<string | string[]>('modelValue')
const currentStep = defineModel<number>('currentStep', {default: 0})

const animation = ref<'entering' | 'entered' | 'exiting' | 'exited'>('exited')
const direction = ref<'forward' | 'backward'>('forward')
const inputValue = ref('')

const showInput = computed(() => {
    return (
        (props.step === 2 && (Array.isArray(modelValue.value) ? modelValue.value.includes('其他') : modelValue.value === '其他')) ||
        (props.step === 4 && (Array.isArray(modelValue.value) ? modelValue.value.includes('我要补充') : modelValue.value === '我要补充'))
    )
})

watch(currentStep, (newValue, oldValue) => {
    direction.value = newValue > oldValue ? 'forward' : 'backward'
    if (newValue === props.step) {
        animation.value = 'entering'
    } else if (oldValue === props.step) {
        animation.value = 'exiting'
    }
})

const onTransitionEnd = () => {
    if (animation.value === 'entering') animation.value = 'entered'
    else if (animation.value === 'exiting') animation.value = 'exited'
}

defineExpose({
    inputValue
})
</script>

<template>
    <view :class="['questionnaireItem', animation, direction]"
          :hidden="animation === 'exited'"
          @animationend="onTransitionEnd">
        <view class="question">
            <text>{{ question }}<text class="multiple">{{ multiple ? '（多选）' : '' }}</text></text>
        </view>

        <StyledRadioGroup block v-model="modelValue" :multiple="props.multiple">
            <view :class="['options', {'singleRow': step === 1}]">
                <StyledLabel v-for="(option, index) in options" :key="index">
                    <view :class="['option', {
            'active': (Array.isArray(modelValue) ? modelValue.includes(option) : modelValue === option)
          }]">
                        <text class="label">{{ option }}</text>
                        <StyledRadio :value="option" />
                    </view>
                </StyledLabel>
            </view>
        </StyledRadioGroup>

        <view v-if="showInput" class="inputContainer">
            <input
                v-if="step === 2"
                type="text"
                v-model="inputValue"
                placeholder="请输入您的保障规划方向"
            />
            <textarea
                v-if="step === 4"
                v-model="inputValue"
                placeholder="请输入您的补充内容"
            />
        </view>
    </view>
</template>

<style scoped>
.questionnaireItem {
    position: absolute;
    width: 100%;
    box-sizing: border-box;
    margin-top: 84rpx;
    padding: 0 55rpx;
}
.questionnaireItem.forward.entering{
    animation: fadeIn 300ms 200ms both;
}
.questionnaireItem.backward.entering {
    animation: fadeOut 300ms 200ms both reverse;
}
.questionnaireItem.forward.exiting{
    animation: fadeOut 300ms 200ms both;
}
.questionnaireItem.backward.exiting {
    animation: fadeIn 300ms 200ms both reverse;
}
.question {
    color: rgba(6, 20, 37, 0.80);
    font-size: 40rpx;
    font-weight: bold;
    margin-bottom: 64rpx;
}
.multiple {
    font-size: 28rpx;
    line-height: 44rpx;
}
.options {
    display: grid;
    width: 100%;
    grid-template-columns: repeat(2, 1fr);
    grid-gap: 32rpx;
}
.options.singleRow {
    grid-template-columns: 1fr;
}
.option {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 120rpx;
    padding: 0 32rpx;
    border-radius: 20rpx;
    box-sizing: border-box;
    border: 2rpx solid transparent;
    background: rgba(157, 185, 201, 0.15);
}
.option.active {
    border: 2rpx solid rgba(6, 198, 214, 0.60);
    background: rgba(6, 198, 214, 0.10);
}
.label {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
}
@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateX(100%);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}
@keyframes fadeOut {
    from {
        opacity: 1;
        transform: translateX(0);
    }
    to {
        opacity: 0;
        transform: translateX(-100%);
    }
}
.inputContainer {
    width: 640rpx;
    padding: 20rpx 32rpx;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    flex-shrink: 0;
    border-radius: 20rpx;
    background: rgba(157, 185, 201, 0.15);
    color:rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    margin-top: 32rpx;
}
.inputContainer input,
.inputContainer textarea {
    width: 100%;
    background: transparent;
    border: none;
    outline: none;
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
}
.inputContainer textarea {
    height: 200rpx;
    resize: none;
}
</style>
