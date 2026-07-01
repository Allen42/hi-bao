<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface CompanyOption {
  label: string
  value: string
}

const props = defineProps({
  title: {
      type: String,
      default: ''
  },
  options: {
      type: Array as () => CompanyOption[],
      default: () => []
  },
  placeholder: {
      type: String,
      default: '请选择公司名称'
  },
  searchPlaceholder: {
      type: String,
      default: '输入公司名称进行搜索'
  },
  modelValue: {
      type: [String, Number],
      default: ''
  },
  label: {
      type: String,
      default: '所属公司'
  },
  required: {
      type: Boolean,
      default: false
  },
  top: {
      type: Boolean,
      default: false
  },
  disabled: {
      type: Boolean,
      default: false
  },
  border: {
      type: Boolean,
      default: true
  }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const showSelector = ref(false)
const searchText = ref('')
const selectedLabel = ref('')
const originalTitle = ref('')

const menuButton = uni.getMenuButtonBoundingClientRect()
const {statusBarHeight, screenWidth} = uni.getWindowInfo()
const horizontalPadding = screenWidth - menuButton.right

const openSelector = () => {
  if(props.disabled) return
  originalTitle.value = props.title
  uni.setNavigationBarTitle({
    title: props.label
  })
  showSelector.value = true
}

const handleClose = () => {
  uni.setNavigationBarTitle({
    title: originalTitle.value
  })
  showSelector.value = false
  searchText.value = ''
}

const handleCancel = () => {
  searchText.value = ''
}

watch(() => props.modelValue, (newVal) => {
    const item = props.options.find(item => item.value === newVal)
    selectedLabel.value = item?.label || item?.value || ''
}, { immediate: true, deep: true })

watch(() => props.options, (newOptions) => {
    const item = newOptions.find(item => item.value === props.modelValue)
    selectedLabel.value = item?.label || item?.value || ''
}, { immediate: true, deep: true })

const filteredCompanies = computed(() => {
  if (!searchText.value) return props.options
  return props.options.filter(item =>
      item.value.toLowerCase().includes(searchText.value.toLowerCase()))
})

const highlightText = (text: string) => {
  if (!searchText.value) return text
  const reg = new RegExp(searchText.value, 'gi')
  return text.replace(reg, match =>
      `<span style="color: #06C6D6;">${match}</span>`
  )
}

const handleSelect = (item: CompanyOption) => {
  selectedLabel.value = item.label
  emit('update:modelValue', item.value)
  emit('confirm', item)
  handleClose()
}
</script>

<template>
  <view :class="['formItem', {border}]" @click="openSelector">
    <view :class="['label', { requiredText: required }]">{{ label }}</view>
    <view class="selectedValue" v-if="selectedLabel">{{ selectedLabel }}</view>
    <view class="placeholder" v-else>{{ placeholder }}</view>
    <view class="arrow"></view>
  </view>

  <view class="companySelectorContainer" v-if="showSelector" :style="{top: top ? `${statusBarHeight + horizontalPadding + menuButton.height}px` : 0}">
    <view class="searchContent">
      <view class="searchBar">
        <input
            class="searchInput"
            v-model="searchText"
            :placeholder="searchPlaceholder"
        />
      </view>
      <view v-if="searchText" class="cancelBtn" @click="handleCancel">取消</view>
    </view>
    <view v-if="searchText" class="searchResultsHeader">搜索结果</view>
    <scroll-view class="companyList" scroll-y>
      <view
          v-for="(item, index) in filteredCompanies"
          :key="index"
          class="companyItem"
          @click="handleSelect(item)"
      >
        <rich-text :nodes="highlightText(item.value)" />
      </view>
    </scroll-view>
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
  background-color: #fff;
}

.border {
    border-bottom: 1rpx solid #eee;
}

.label {
  color: rgba(6, 20, 37, 0.80);
  font-size: 32rpx;
  line-height: 48rpx;
  flex-shrink: 0;
}

.label.requiredText::before {
  content: '*';
  color: #CC4242;
  font-size: 32rpx;
  line-height: 48rpx;
}

.selectedValue {
  color: rgba(6, 20, 37, 0.80);
  font-size: 32rpx;
  line-height: 48rpx;
  flex: 1;
  text-align: right;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-left: 12rpx;
}

.placeholder {
  color: rgba(6, 26, 37, 0.20);
  font-size: 32rpx;
  line-height: 48rpx;
  flex: 1;
  text-align: right;
}

.arrow {
  width: 36rpx;
  height: 36rpx;
  background: url("arrow.svg") no-repeat center / contain;
}

.companySelectorContainer {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f6f7fa;
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.searchContent {
  width: 670rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin: 48rpx auto 24rpx;
}

.searchBar {
  flex: 1;
  height: 68rpx;
  padding: 12rpx 24rpx;
  box-sizing: border-box;
  background-color: rgba(157, 185, 201, 0.16);
  border-radius: 34rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.searchBar::before {
  content: '';
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
  background: url("search.svg") no-repeat center / contain;
}

.searchInput {
  height: 44rpx;
  font-size: 28rpx;
  flex: 1;
}

.cancelBtn {
  color: rgba(6, 20, 37, 0.80);
  font-size: 28rpx;
}

.searchResultsHeader {
  color: rgba(6, 24, 37, 0.40);
  font-size: 24rpx;
  line-height: 36rpx;
  margin: 0 40rpx 12rpx;
}

.companyList {
  flex: 1;
  overflow: hidden;
}

.companyItem {
  width: 670rpx;
  padding: 30rpx 0;
  margin: 0 40rpx;
  border-bottom: 1rpx solid rgba(6, 28, 37, 0.08);
  font-size: 32rpx;
  line-height: 48rpx;
  color: rgba(6, 20, 37, 0.80);
}
</style>