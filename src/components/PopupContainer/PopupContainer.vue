<script setup lang="ts">
import {ref} from 'vue'

withDefaults(defineProps<{
    mask?: boolean
    closable?: boolean
}>(), {
    mask: true,
    closable: true
})

const animation = ref<'entering' | 'entered' | 'exiting' | 'exited'>('exited')
const resolves: ((...args: any[]) => any)[] = []

const show = async <T = void>() => {
    animation.value = 'entering'
    return await new Promise<T>(resolve => resolves.push(resolve))
}

const hide = (value?: any) => {
    animation.value = 'exiting'
    resolves.splice(0).forEach(resolve => resolve(value))
}

const onTransitionEnd = () => {
    if (animation.value === 'entering') animation.value = 'entered'
    else if (animation.value === 'exiting') animation.value = 'exited'
}

defineExpose({show, hide})
</script>

<template>
    <!-- #ifdef MP-WEIXIN -->
    <root-portal>
    <!-- #endif -->
        <view :class="['popupContainer', animation, {closable}]" :hidden="animation === 'exited'">
            <view class="mask" :hidden="!mask" @click="hide()" />
            <view class="container" @animationend="onTransitionEnd()">
                <slot />
            </view>
        </view>
    <!-- #ifdef MP-WEIXIN -->
    </root-portal>
    <!-- #endif -->
</template>

<style scoped>
.popupContainer {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    z-index: 500;
    overflow: hidden;
}

.mask {
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, .75);
    pointer-events: none;
}

.popupContainer.closable .mask {
    pointer-events: initial;
}

.popupContainer.entering .mask {
    animation: fadeIn 300ms backwards;
}

.popupContainer.exiting .mask {
    animation: fadeOut 300ms forwards;
}

.container {
    position: absolute;
    z-index: 1;
    left: 0;
    bottom: 0;
    right: 0;
    top: 0;
    width: max-content;
    height: max-content;
    margin: auto;
}

.popupContainer.entering .container {
    animation: fadeIn 300ms backwards;
}

.popupContainer.exiting .container {
    animation: fadeOut 300ms forwards;
}

@keyframes fadeIn {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

@keyframes fadeOut {
    from {
        opacity: 1;
    }
    to {
        opacity: 0;
    }
}
</style>