<script setup lang="ts">
import {ref} from 'vue'

withDefaults(defineProps<{
    closable?: boolean
}>(), {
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
        <view :class="['slideUp', animation, {closable}]" :hidden="animation === 'exited'">
            <view class="mask" @click="hide()" @animationend="onTransitionEnd()" />
            <view class="container">
                <slot />
            </view>
        </view>
    <!-- #ifdef MP-WEIXIN -->
    </root-portal>
    <!-- #endif -->
</template>

<style scoped>
.slideUp {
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

.slideUp.entering .mask {
    animation: fadeIn 300ms backwards;
}

.slideUp.exiting .mask {
    animation: fadeOut 300ms forwards;
}

.slideUp.closable .mask {
    pointer-events: initial;
}

.container {
    position: absolute;
    z-index: 1;
    left: 0;
    bottom: 0;
    width: 100%;
}

.slideUp.entering .container {
    animation: slideUp 300ms backwards;
}

.slideUp.exiting .container {
    animation: slideDown 300ms forwards;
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

@keyframes slideUp {
    from {
        transform: translateY(100%);
    }
    to {
        transform: translateY(0);
    }
}

@keyframes slideDown {
    from {
        transform: translateY(0);
    }
    to {
        transform: translateY(100%);
    }
}
</style>