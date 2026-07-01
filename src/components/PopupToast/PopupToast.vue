<script setup lang="ts">
import PopupContainer from "@/components/PopupContainer/PopupContainer.vue";
import {reactive, ref} from "vue";

const popupContainer = ref<InstanceType<typeof PopupContainer>>()
const options = reactive<Pick<UniNamespace.ShowToastOptions, 'title' | 'mask' | 'duration'> & {
    icon?: Extract<UniNamespace.ShowToastOptions['icon'], 'success' | 'fail' | 'none'>
}>({})

const show = async ({mask = false, icon = 'success', ...rest}: typeof options) => {
    Object.assign(options, {mask, icon, ...rest})
    const {duration = 1500} = rest
    const task = popupContainer.value?.show()
    const symbol = Symbol('timeout')
    const timeout = new Promise<symbol>((resolve => setTimeout(resolve, duration))).then(() => symbol)
    const race = await Promise.race([task, timeout])
    if (race !== symbol) return
    popupContainer.value?.hide()
    await task
}

defineExpose({show})
</script>

<template>
    <PopupContainer ref="popupContainer" :mask="options.mask">
        <view :class="['popupToast', options.icon]">
            {{options.title}}
        </view>
    </PopupContainer>
</template>

<style scoped>
.popupToast {
    padding: 48rpx 64rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 6rpx;
    border-radius: 32rpx;
    background: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    color: white;
}

.popupToast::before {
    content: '';
    display: inline-block;
    width: 64rpx;
    height: 64rpx;
    background: center / contain no-repeat;
}

.popupToast.success::before {
    background-image: url("./success.svg");
}

.popupToast.fail::before {
    background-image: url("./fail.svg");
}

.popupToast.none::before {
    display: none;
}
</style>