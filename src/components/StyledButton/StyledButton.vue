<script setup lang="ts">
import type {ButtonOpenType, ButtonProps} from '@uni-helper/uni-app-types'

withDefaults(defineProps<Partial<{
    size: 'small' | 'medium' | 'large'
    type: 'primary' | 'secondary' | 'default' | 'link' | 'text' | 'intense'
    shape: 'rectangle' | 'round'
    icon: string
    block: boolean
    disabled: boolean
    openType: ButtonOpenType
    appParameter: string
}>>(), {
    size: 'medium',
    type: 'default',
    shape: import.meta.env.VITE_APPLICATION_USER_SIDE_TYPE === 'clientSide' ? 'round' : 'rectangle'
})

defineEmits<Partial<{
    click: [event: MouseEvent]
    chooseavatar: Parameters<NonNullable<ButtonProps['onChooseavatar']>>
    agreeprivacyauthorization: Parameters<NonNullable<ButtonProps['onAgreeprivacyauthorization']>>
    getphonenumber: Parameters<NonNullable<ButtonProps['onGetphonenumber']>>
    opensetting: Parameters<NonNullable<ButtonProps['onOpensetting']>>
    launchapp: Parameters<NonNullable<ButtonProps['onLaunchapp']>>
    error: Parameters<NonNullable<ButtonProps['onError']>>
}>>()
</script>

<template>
    <button
        :class="['styledButton', size, type, shape, {block}]" :disabled="disabled" :open-type="openType" :app-parameter="appParameter"
        @click="$emit('click', $event)"
        @chooseavatar="$emit('chooseavatar', $event)"
        @agreeprivacyauthorization="$emit('agreeprivacyauthorization', $event)"
        @getphonenumber="$emit('getphonenumber', $event)"
        @opensetting="$emit('opensetting', $event)"
        @launchapp="$emit('launchapp', $event)"
        @error="$emit('error', $event)"
    >
        <view class="icon" :style="{backgroundImage: `url('${icon}')`}" :hidden="!icon" />
        <slot />
    </button>
</template>

<style scoped>
.styledButton {
    display: inline-block;
    text-align: center;
    margin: 0 auto;
}

.styledButton.rectangle {
    border-radius: 12rpx;
}

.styledButton.round {
    border-radius: 1000rpx;
}

.styledButton.block {
    display: block;
    width: auto;
}

.styledButton.small {
    line-height: 2.166666666666667;
    padding: 0 16rpx;
    font-size: 24rpx;
}

.styledButton.medium {
    line-height: 2.857142857142857;
    padding: 0 24rpx;
    font-size: 28rpx;
}

.styledButton.large {
    line-height: 3.25;
    padding: 0 36rpx;
    font-size: 32rpx;
    font-weight: bold;
}

.styledButton.primary {
    background: #06C6D6;
    color: white;
}

.styledButton.secondary {
    background: rgba(6, 198, 214, 0.15);
    color: #06C6D6;
}

.styledButton.default {
    background: rgba(157, 185, 201, 0.15);
    color: rgba(6, 20, 37, 0.80);
}

.styledButton.link {
    background: transparent;
    color: #06C6D6;
}

.styledButton.text {
    background: transparent;
    color: rgba(6, 20, 37, 0.80);
}

.styledButton.intense {
    background: linear-gradient(90deg, #04D7E9 0%, #00AAF2 100%);
    color: white;
}

.styledButton[disabled] {
    opacity: .5;
}

.icon {
    display: inline-block;
    background: center / contain no-repeat;
}

.icon[hidden] {
    display: none;
}

.styledButton.small .icon {
    width: 28rpx;
    height: 28rpx;
    margin-right: 4rpx;
    vertical-align: -6rpx;
}

.styledButton.medium .icon {
    width: 36rpx;
    height: 36rpx;
    margin-right: 8rpx;
    vertical-align: -8rpx;
}

.styledButton.large .icon {
    width: 42rpx;
    height: 42rpx;
    margin-right: 12rpx;
    vertical-align: -10rpx;
}
</style>