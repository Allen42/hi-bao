<script setup lang="ts">
import qs from 'qs';
import {ref} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import {uploadFile} from "@/services/common";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const slideUp = ref<InstanceType<typeof SlideUp>>()

const show = async () => {
    await slideUp.value?.show()
}

const navigateToAddPolicyPage = wrapWithErrorMessage(async () => {
    await uni.navigateTo({url: '/packages/client-side/order/add-policy/index'})
    slideUp.value?.hide()
})

const shootOrAlbum = wrapWithErrorMessage(async () =>{
    const result = await new Promise<UniApp.ChooseMediaSuccessCallbackResult>((resolve, reject) => {
        uni.chooseMedia({count: 1, success: resolve, fail: reject})
    }).catch(reason => reason as UniApp.GeneralCallbackResult)
    if (result.errMsg.toLowerCase().includes('cancel')) return
    if (!('tempFiles' in result)) throw new Error(result.errMsg)
    const {tempFiles: [{tempFilePath}]} = result
    const policyFilePath = await uploadFile(tempFilePath)
    await uni.navigateTo({url: `/packages/client-side/order/add-policy/index?${qs.stringify({policyFilePath})}`})
    slideUp.value?.hide()
})

const uploadPolicyFile = wrapWithErrorMessage(async () =>{
    const result = await new Promise<UniApp.ChooseMessageFileSuccessCallbackResult>((resolve, reject) => {
        uni.chooseMessageFile({count: 1, success: resolve, fail: reject, type: 'file', extension: ['docx','doc','pdf']})
    }).catch(reason => reason as UniApp.GeneralCallbackResult)
    if (result.errMsg.toLowerCase().includes('cancel')) return
    if(!('tempFiles' in result)) throw new Error(result.errMsg)
    const {tempFiles: [{path}]} = result
    const policyFilePath = await uploadFile(path)
    await uni.navigateTo({url: `/packages/client-side/order/add-policy/index?${qs.stringify({policyFilePath})}`})
    slideUp.value?.hide()
})

defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp">
        <PopupPanel title="添加方式" @close="slideUp?.hide()">
            <view class="popupAddPolicy">
                <view class="option">
                    <button class="shootOrAlbum" @click="shootOrAlbum">拍照或相册选择</button>
                </view>
                <!--  当前仅支持图片识别，暂时移除该选项  -->
                <view class="option" hidden>
                    <button class="uploadPolicyFile" @click="uploadPolicyFile">上传文件识别</button>
                </view>
                <view class="option">
                    <button class="recordManually" @click="navigateToAddPolicyPage">手工录入</button>
                </view>
            </view>
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>
.popupAddPolicy {
    background-color: #fff;
    display: flex;
    flex-direction: column;
    padding-bottom: 40rpx;
}
.option {
    height: 108rpx;
    margin: 0 40rpx;
    position: relative;
}

.option::after {
    content: '';
    display: inline-block;
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 1rpx;
    background-color: rgba(6, 28, 37, 0.08);
}

.option:last-child::after {
    display: none;
}

.shootOrAlbum,
.uploadPolicyFile,
.recordManually {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(6, 20, 37, 0.80);
}
</style>
