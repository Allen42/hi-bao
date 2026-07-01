<script setup lang="ts">
import {inject, onMounted, ref} from "vue";
import type {TextareaProps} from '@uni-helper/uni-app-types'
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {ensurePhoneNumberAuthenticated, fetchPersonalBasicInfo, updatePersonalBasicInfo} from "@/services/agent";
import {providerKey} from "@/packages/agent-side/account/settings/key";

const introduction = ref('')
const initialValue = ref('')
const keyboardHeight = ref(0)
const introductionCount = ref(0)
const saveAreaVisible = ref(false)
const context = inject(providerKey)

const onKeyboardHeightChange: TextareaProps['onKeyboardheightchange'] = (event) => {
    keyboardHeight.value = event.detail.height
    if(event.detail.height === 0) saveAreaVisible.value = false
    else checkValueChanged()
}

const onInput =  () => {
    introductionCount.value = introduction.value.length > 50 ? 50 : introduction.value.length
    checkValueChanged()
}

const checkValueChanged = () => saveAreaVisible.value = introduction.value !== initialValue.value

const save = wrapWithErrorMessage(async () => {
    const isAuthed = await ensurePhoneNumberAuthenticated()
    if (!isAuthed) return
    await updatePersonalBasicInfo({introduction: introduction.value})
    saveAreaVisible.value = false
    context?.onPersonalInfoSubmit()
})

onMounted(wrapWithErrorMessage(async () => {
    const personalBasicInfo = await fetchPersonalBasicInfo()
    introduction.value = personalBasicInfo.introduction
    initialValue.value = personalBasicInfo.introduction
    onInput()
}))

</script>

<template>
    <view class="introduction">
        <view class="introductionLabel">个人简介</view>
        <view class="introductionContent">
            <textarea
                class="introductionTextarea" placeholder="请输入个人简介..." :show-confirm-bar="false" :adjust-position="false"
                v-model="introduction" auto-blur maxlength="50" @input="onInput" @keyboardheightchange="onKeyboardHeightChange"
            />
            <view class="introductionLimit">{{introductionCount}}/50</view>
        </view>
        <view class="saveArea" :style="`bottom: ${keyboardHeight}px`" v-show="saveAreaVisible">
            <button class="saveIntroduction" @click="save">保存</button>
        </view>
    </view>
</template>

<style scoped>
.introduction {
    position: relative;
}
.introduction {
    padding: 30rpx 24rpx;
    box-sizing: border-box;
}
.introduction:after {
    content: '';
    position: absolute;
    left: 24rpx;
    right: 24rpx;
    bottom: 0;
    z-index: 1;
    height: 1rpx;
    background: rgba(6, 26, 37, 0.10);
}
.introductionLabel {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    margin-bottom: 12rpx;
}
.introductionContent {
    display: flex;
    flex-direction: column;
    padding: 24rpx;
    box-sizing: border-box;
    font-size: 28rpx;
    line-height: 44rpx;
    width: 100%;
    height: 240rpx;
    border-radius: 20rpx;
    background: rgba(157, 185, 201, 0.15);
}
.introductionTextarea {
    flex: 1;
}
.introductionLimit {
    color: rgba(6, 24, 37, 0.40);
    text-align: right;
    font-size: 24rpx;
    line-height: 36rpx;
}
.saveArea {
    position: fixed;
    left: 0;
    right: 0;
    z-index: 10;
    padding: 16rpx 40rpx;
    background: #E5ECF0;
    transition: all .5s;
}
.saveIntroduction {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 96rpx;
    border-radius: 12rpx;
    background: #FFFFFF;
}
</style>
