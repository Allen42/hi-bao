<script setup lang="ts">
import {computed, inject, onMounted, reactive, ref} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {ensurePhoneNumberAuthenticated, fetchPersonalBasicInfo, updatePersonalBasicInfo} from "@/services/agent";
import {providerKey} from "@/packages/agent-side/account/settings/key";
import StyledButton from "@/components/StyledButton/StyledButton.vue";

const slideUp = ref<InstanceType<typeof SlideUp>>()
const personalTags = reactive<string[]>([])
const tagInputFocus = ref(false)
const newTag = ref('')
const context = inject(providerKey)
const isTagLimitReached = computed(() => personalTags.length >= 4)
const showPopupAddTag = async () => {
    const isAuthed = await ensurePhoneNumberAuthenticated()
    if (!isAuthed) return
    tagInputFocus.value = true
    await slideUp.value?.show()
    tagInputFocus.value = false
}

const onUpdatePersonalTags = wrapWithErrorMessage(async () => {
    await updatePersonalBasicInfo({personalTags})
    context?.onPersonalInfoSubmit()
})

const confirm = async () => {
    if(personalTags.find(tag => tag === newTag.value)) throw new Error('已有重复标签')
    personalTags.push(newTag.value)
    newTag.value = ''
    await onUpdatePersonalTags()
    slideUp.value?.hide()
}

const deleteTag = async (newTag: string) => {
    personalTags.splice(0, Infinity, ...personalTags.filter(tag => tag !== newTag))
    await onUpdatePersonalTags()
}

onMounted(wrapWithErrorMessage(async () => {
    personalTags.splice(0, Infinity,...((await fetchPersonalBasicInfo()).personalTags))
}))
</script>

<template>
    <view class="personalTags">
        <view class="personalTagsHeader">
            <text class="title">个人标签</text>
            <view class="tagsTips">最多添加4个标签</view>
        </view>
        <view class="personalTagsContent">
            <view class="personalTag" v-for="(tag, index) in personalTags" :key="index">
                {{tag}}
                <view class="deleteTag" @click="deleteTag(tag)"/>
            </view>
            <button class="customTag" v-show="!isTagLimitReached" @click="showPopupAddTag">自定义标签</button>
        </view>
        <SlideUp ref="slideUp" :closable="false">
            <PopupPanel title="添加标签" @close="slideUp?.hide()">
                <view class="addTag">
                    <input type="text" class="tagInput" v-model="newTag" :focus="tagInputFocus" cursor-spacing="70">
                    <view class="footer">
                        <StyledButton class="cancel" size="large" type="text" block @click="slideUp?.hide()">取消</StyledButton>
                        <StyledButton class="confirm" size="large" type="text" block @click="confirm" :disabled="!newTag.length">确定</StyledButton>
                    </view>
                </view>
            </PopupPanel>
        </SlideUp>
    </view>
</template>

<style scoped>
.personalTags {
    padding: 30rpx 24rpx;
    box-sizing: border-box;
}
.personalTagsHeader {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16rpx;
}
.title {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}
.tagsTips {
    display: flex;
    align-items: center;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
.tagsTips:after {
    content: '';
    width: 24rpx;
    height: 24rpx;
    margin-left: 8rpx;
    background: url("./warning.svg") no-repeat center / contain;
}
.personalTagsContent {
    display: flex;
    align-items: center;
    gap: 16rpx;
    flex-wrap: wrap;
}
.personalTag {
    position: relative;
    display: flex;
    align-items: center;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
    height: 64rpx;
    min-width: min-content;
    padding: 0 24rpx;
    box-sizing: border-box;
    border-radius: 12rpx;
    background: rgba(157, 185, 201, 0.15);
}
.deleteTag {
    position: absolute;
    right: -10rpx;
    top: -10rpx;
    width: 28rpx;
    height: 28rpx;
    background: url("./delete.svg") no-repeat center / contain;
}
.customTag {
    display: flex;
    align-items: center;
    padding: 0 24rpx;
    height: 64rpx;
    box-sizing: border-box;
    color: #06C6D6;
    font-size: 28rpx;
    line-height: 44rpx;
    border-radius: 12rpx;
    background: rgba(6, 198, 214, 0.15);
}
.customTag:before {
    content: '';
    width: 32rpx;
    height: 32rpx;
    margin-right: 8rpx;
    background: url("./add.svg") no-repeat center / contain;
}
.addTag {
    padding: 0 40rpx 20rpx 40rpx;
    box-sizing: border-box;
}
.tagInput {
    height: 92rpx;
    border-radius: 20rpx;
    background: rgba(157, 185, 201, 0.15);
    padding: 24rpx;
    box-sizing: border-box;
}
.footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 108rpx;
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
