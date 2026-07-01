<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'

interface PickerOption {
    label: string
    value: string | number
}

const props = defineProps({
    title: { type: String, default: '请选择' },
    options: { type: Array as () => PickerOption[], default: () => [] },
    placeholder: { type: String, default: '请选择' },
    modelValue: { type: [String, Number], default: '' },
    label: String,
    required: Boolean,
    disabled: Boolean,
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const showPicker = ref(false)
const pickerValue = ref([0])
const selectedLabel = ref('')

watch(
    () => props.modelValue,
    (newVal) => {
        const index = props.options.findIndex((item) => item.value === newVal)
        if (index >= 0) {
            pickerValue.value = [index]
            selectedLabel.value = props.options[index].label
        }
    },
    { immediate: true }
)

const handlePickerChange = (e: any) => {
    const value = e.detail.value[0]
    pickerValue.value = [value]
}

const handleConfirm = () => {
    const selectedIndex = pickerValue.value[0]
    if (props.options[selectedIndex]) {
        const selected = props.options[selectedIndex]
        selectedLabel.value = selected.label
        emit('update:modelValue', selected.value)
        emit('confirm', selected)
    }
    hidePicker()
}

const handleShowPicker = () => {
    if(props.disabled) return
    showPicker.value = true
    uni.$emit('pickerVisible', true)
    uni.$emit('hideAllPickers')
}

const hidePicker = () => {
    showPicker.value = false
    uni.$emit('pickerVisible', false)
}

onUnmounted(() => {
    uni.$off('hideAllPickers', hidePicker)
})

defineExpose({
    handleShowPicker,
})
</script>

<template>
    <slot name="trigger" :showPicker="handleShowPicker">
        <view class="formItem" @click="handleShowPicker">
            <view :class="['label', { requiredText: required }]">{{ label }}</view>
            <view class="selectedValue" v-if="selectedLabel">{{ selectedLabel }}</view>
            <view class="placeholder" v-else>{{ placeholder }}</view>
        </view>
    </slot>

    <view
        class="pickerMask"
        :class="{ maskShow: showPicker }"
        @click.stop="hidePicker"
    ></view>

    <view class="pickerContainer" :class="{ pickerShow: showPicker }">
        <view class="pickerHeader">
            <view class="pickerTitle">{{ title }}</view>
        </view>

        <picker-view
            class="pickerContent"
            :value="pickerValue"
            @change="handlePickerChange"
            v-if="showPicker"
            :indicator-style="{ height: '104rpx' }"
        >
            <picker-view-column>
                <view
                    :class="['pickerItem', { pickerItemSelected: pickerValue[0] === index }]"
                    v-for="(item, index) in options"
                    :key="index"
                >
                    {{ item.label }}
                </view>
            </picker-view-column>
        </picker-view>

        <view class="pickerFooter">
            <view class="pickerBtn cancel" @click.stop="hidePicker">取消</view>
            <view class="pickerBtn confirm" @click.stop="handleConfirm">确定</view>
        </view>
    </view>
</template>

<style scoped>
.formItem {
  padding: 30rpx 24rpx;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.label {
  color: rgba(6, 20, 37, 0.80);
  font-size: 32rpx;
  line-height: 48rpx;
}

.label.requiredText::before {
  content: '*';
  color: #CC4242;
  font-size: 32rpx;
  line-height: 48rpx;
}

.selectedValue {
  color: rgba(6, 20, 37, 0.80);
  font-size: 28rpx;
  line-height: 44rpx;
}

.placeholder {
  color: rgba(6, 26, 37, 0.20);
  font-size: 32rpx;
  line-height: 48rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.placeholder::after {
  content: '';
  width: 36rpx;
  height: 36rpx;
  flex-shrink: 0;
  background: url("./arrow.svg") no-repeat center / contain;
}

.pickerMask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0);
  z-index: 998;
  visibility: hidden;
  transition: all 0.3s ease;
  opacity: 0;
}

.pickerMask.maskShow {
  background-color: rgba(0, 0, 0, 0.60);
  visibility: visible;
  opacity: 1;
}

.pickerContainer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: -100%;
  z-index: 999;
  background-color: #fff;
  border-radius: 32rpx 32rpx 0 0;
  padding-bottom: env(safe-area-inset-bottom);
  transition: all 0.3s ease;
}

.pickerContainer.pickerShow {
  bottom: 0;
}

.pickerHeader {
  padding: 30rpx 42rpx;
  position: relative;
}

.pickerHeader::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 10rpx;
  height: 38rpx;
  border-radius: 0 8rpx 8rpx 0;
  background: #06C6D6;
}

.pickerTitle {
  color: rgba(6, 20, 37, 0.80);
  font-size: 32rpx;
  font-weight: bold;
  line-height: 48rpx;
}

.pickerContent {
  width: 670rpx;
  height: 420rpx;
  border: none;
  position: relative;
  margin: 0 auto;
}

.pickerItem {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 104rpx;
  line-height: 104rpx;
  color: rgba(6, 20, 37, 0.80);
  font-size: 32rpx;
  transition: all 0.3s;
  border: none !important;
}

.pickerItemSelected {
  font-weight: bold;
  font-size: 34rpx;
  background: rgba(157, 185, 201, 0.15);
  border-radius: 12rpx;
}

.pickerFooter {
  display: flex;
  padding: 30rpx 40rpx;
}

.pickerBtn {
  width: 335rpx;
  text-align: center;
  font-size: 32rpx;
  line-height: 48rpx;
}

.cancel {
  color: rgba(6, 20, 37, 0.80);
}

.confirm {
  color: #06C6D6;
  font-weight: bold;
}

.confirm::before {
  content: '';
  width: 3rpx;
  height: 40rpx;
  flex-shrink: 0;
  background: #06C6D6;
}
</style>