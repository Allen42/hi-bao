<script setup lang="ts">
import {computed, ref} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {uploadFile} from "@/services/common";
import {fetchPolicyFileRecognitionResults} from "@/services/client";

const slideUp = ref<InstanceType<typeof SlideUp>>()
const policyFileOrPhotoUrl = defineModel<string>({default: ''})
const emit = defineEmits<{
    reUpload: [Awaited<ReturnType<typeof fetchPolicyFileRecognitionResults>>]
}>()

const documentInfo = computed(() => {
    const nameMatch = policyFileOrPhotoUrl.value.match(/[^/]+$/);
    const documentName = nameMatch ? nameMatch[0] : ''
    return {documentName, type: documentName.split('.').pop() || ''}
})

const isEmpty = computed(() => !Boolean(policyFileOrPhotoUrl.value))

const fileType = computed(() => ['docx','doc','pdf'].includes(documentInfo.value.type) ? 'document' : 'photo')

const previewThumbnails = async () => {
    if(isEmpty.value) return
    await uni.previewImage({urls: [policyFileOrPhotoUrl.value]})
}

const shootOrAlbum = wrapWithErrorMessage(async () =>{
    const result = await new Promise<UniApp.ChooseMediaSuccessCallbackResult>((resolve, reject) =>
        uni.chooseMedia({count: 1, success: resolve, fail: reject, mediaType: ['image']})
    ).catch(reason => reason as UniApp.GeneralCallbackResult)
    if (result.errMsg.toLowerCase().includes('cancel')) return
    if (!('tempFiles' in result)) throw new Error(result.errMsg)
    const {tempFiles: [{tempFilePath}]} = result
    const policyFilePath = await uploadFile(tempFilePath)
    policyFileOrPhotoUrl.value = policyFilePath
    emit('reUpload', await wrapWithLoadingPrompt(fetchPolicyFileRecognitionResults)(policyFilePath))
    slideUp.value?.hide()
})

const uploadPolicyFile = wrapWithErrorMessage(async () => {
    const result = await new Promise<UniApp.ChooseMessageFileSuccessCallbackResult>((resolve, reject) => {
        uni.chooseMessageFile({count: 1, success: resolve, fail: reject, type: 'file', extension: ['docx','doc','pdf']})
    }).catch(reason => reason as UniApp.GeneralCallbackResult)
    if (result.errMsg.toLowerCase().includes('cancel')) return
    if(!('tempFiles' in result)) throw new Error(result.errMsg)
    const {tempFiles: [{path}]} = result
    const policyFilePath = await uploadFile(path)
    policyFileOrPhotoUrl.value = policyFilePath
    emit('reUpload', await wrapWithLoadingPrompt(fetchPolicyFileRecognitionResults)(policyFilePath))
    slideUp.value?.hide()
})

</script>

<template>
    <view class="policyFileOrPhoto">
        <view class="policyFileOrPhotoTitle">图片识别</view>
        <view class="policyFileOrPhotoContent">
            <view :class="['document', documentInfo.type]" v-if="fileType === 'document'">
                <view class="documentName">{{documentInfo.documentName}}</view>
            </view>
            <image class="policyPhoto" v-if="fileType === 'photo'" :src="policyFileOrPhotoUrl" @click="previewThumbnails"/>
            <view class="reUpload" @click="shootOrAlbum">{{ isEmpty ? '上传图片识别' : '重新上传' }}</view>
        </view>
    </view>
    <!--  当前仅支持图片识别，暂时不显示该选项弹窗  -->
    <SlideUp ref="slideUp">
        <PopupPanel title="上传方式" @close="slideUp?.hide()">
            <view class="popupAddPolicy">
                <view class="option">
                    <button class="shootOrAlbum" @click="shootOrAlbum">拍照或相册选择</button>
                </view>
                <view class="option">
                    <button class="uploadPolicyFile" @click="uploadPolicyFile">上传文件识别</button>
                </view>
            </view>
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>
.policyFileOrPhoto {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    margin-bottom: 32rpx;
    width: 100%;
}
.policyFileOrPhotoContent {
    display: flex;
    justify-content: space-between;
    align-items: center;
    column-gap: 32rpx;
    height: 168rpx;
    padding: 0 24rpx;
    border-radius: 20rpx;
    box-sizing: border-box;
    background-color: white;
}
.policyPhoto {
    width: 136rpx;
    height: 136rpx;
    border-radius: 20rpx;
    background-color: #f1f5f7;
}
.reUpload {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    color: #06C6D6;
    flex: 1;
    height: 100%;
    font-size: 28rpx;
    line-height: 44rpx;
}
.reUpload:before {
    content: '';
    width: 36rpx;
    height: 36rpx;
    background: url("reUpload.svg") no-repeat center / contain;
}
.policyFileOrPhotoTitle{
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}
.document {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100rpx;
    width: 450rpx;
    padding: 0 24rpx;
    box-sizing: border-box;
    border-radius: 12rpx;
    background: rgba(157, 185, 201, 0.15);
}
.document::before {
    content: '';
    display: none;
    width: 52rpx;
    height: 52rpx;
    flex-shrink: 0;
    margin-right: 8rpx;
    background: no-repeat center / contain;
}
.document.docx::before,
.document.doc::before {
    display: inline-block;
    background-image: url("doc.svg");
}
.document.pdf::before {
    display: inline-block;
    background-image: url("pdf.svg");
}
.documentName {
    flex: 1;
    font-size: 28rpx;
    line-height: 44rpx;
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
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
.uploadPolicyFile {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>
