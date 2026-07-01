<script setup lang="ts">
import {computed} from 'vue'
import StyledRadioGroup from "@/components/StyledRadio/StyledRadioGroup.vue";
import StyledRadio from "@/components/StyledRadio/StyledRadio.vue";
import StyledLabel from "@/components/StyledLabel/StyledLabel.vue";

type Option = {label: string, value: unknown}
const props = defineProps<{
    options: Option[]
}>()
defineEmits<{
    select: [value: Option]
}>()
const moduleValue = defineModel<unknown>()
const stringModelValue = computed({
    get: () => String(moduleValue.value),
    set: (val) => {
        // 尝试转换回数字，如果是数字类型的 StarAgentSortType
        const numVal = Number(val);
        moduleValue.value = Number.isNaN(numVal) ? val : numVal;
    }
})

const stringOptions = computed(() =>
    props.options.map(option => ({
        ...option,
        value: String(option.value)
    }))
)

const getOriginalOption = (stringValue: string) => {
    return props.options.find(opt => String(opt.value) === stringValue);
}
</script>

<template>
    <view class="optionSelector">
        <StyledRadioGroup block v-model="stringModelValue" >
            <view class="options">
                <StyledLabel v-for="(option, index) in stringOptions" :key="index" >
                    <view :class="['option', {'last': index === stringOptions.length - 1}]"
                          @click="$emit('select', getOriginalOption(option.value)!)" >
                        <text class="label">{{option.label}}</text>
                        <view class="radio">
                            <StyledRadio :value="option.value" v-show="stringModelValue === option.value" />
                        </view>
                    </view>
                </StyledLabel>
            </view>
        </StyledRadioGroup>
    </view>
</template>

<style scoped>
.options {
    display: flex;
    flex-direction: column;
    width: 100%;
}
.option {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-height: 108rpx;
    padding: 0 40rpx;
    box-sizing: border-box;
}
.option:after {
    content: '';
    position: absolute;
    left: 40rpx;
    right: 40rpx;
    bottom: 0;
    z-index: 1;
    height: 1rpx;
    background: rgba(6, 26, 37, 0.10);
}
.option.last:after {
    display: none;
}
.label {
    line-height: 48rpx;
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
}
.radio {
    min-width: 48rpx;
}
</style>
