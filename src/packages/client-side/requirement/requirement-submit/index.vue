<script setup lang="ts">
import { ref, reactive, computed, watch } from "vue";
import { submitRequirement, fetchDemandPageList, updateRequirement } from "@/services/client";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import QuestionnaireItem from "@/components/ClientSide/QuestionnaireItem/QuestionnaireItem.vue";
import QuestionnaireFirstStep from "@/components/ClientSide/QuestionnaireFirstStep/QuestionnaireFirstStep.vue";
import QuestionnaireCompleted from "@/components/ClientSide/QuestionnaireCompleted/QuestionnaireCompleted.vue";
import { wrapWithErrorMessage, wrapWithLoadingPrompt } from "@/components/ErrorMessage";
import { onLoad } from "@dcloudio/uni-app"


const currentStep = ref(0);

const form = reactive({
    buyingFor: [] as string[], // 组件用数组
    insuranceType: [] as string[],
    occupation: '',
    remark: ''
})

const demandId = ref<string>('')

onLoad(async (options) => {
    if (options?.demandId) {
        demandId.value = options.demandId;
        currentStep.value = 1;
        const { demands } = await fetchDemandPageList();
        const editDemand = demands.find(demand => demand.demandId == options.demandId);
        if (editDemand) {
            form.buyingFor = editDemand.buyingFor ? editDemand.buyingFor.split('、') : [];
            if (editDemand.insuranceType) {
                const allOptions = ['医疗','意外','健康','养老金','财富传承','其他'];
                const types = editDemand.insuranceType.split('、');
                const insuranceSelected: string[] = [];
                types.forEach(item => {
                    if (allOptions.includes(item)) {
                        insuranceSelected.push(item);
                    } else {
                        insuranceSelected.push('其他');
                        questionnaireRefs.insuranceType!.inputValue = item;
                    }
                });
                form.insuranceType = insuranceSelected;
            }
            form.occupation = editDemand.occupation || '';
            if (editDemand.remark) {
                if (editDemand.remark === '没有补充') {
                    form.remark = '没有补充';
                } else {
                    form.remark = '我要补充';
                    questionnaireRefs.remark!.inputValue = editDemand.remark;
                }
            }
        }
    }
});

const questionnaireRefs = reactive<{
    insuranceType?: InstanceType<typeof QuestionnaireItem>;
    remark?: InstanceType<typeof QuestionnaireItem>;
}>({});

const canProceed = ref(false);

const bindInsuranceRef = (el: InstanceType<typeof QuestionnaireItem> | null) => {
    if (el) questionnaireRefs.insuranceType = el;
};
const bindRemarkRef = (el: InstanceType<typeof QuestionnaireItem> | null) => {
    if (el) questionnaireRefs.remark = el;
};

const updateCanProceed = () => {
    switch (currentStep.value) {
        case 1:
            canProceed.value = Array.isArray(form.buyingFor) && form.buyingFor.length > 0;
            break;
        case 2: {
            const insuranceItem = questionnaireRefs.insuranceType;
            if (!Array.isArray(form.insuranceType) || form.insuranceType.length === 0) {
                canProceed.value = false;
                break;
            }
            if (form.insuranceType.includes('其他')) {
                canProceed.value = !!insuranceItem?.inputValue?.trim?.();
            } else {
                canProceed.value = true;
            }
            break;
        }
        case 3:
            canProceed.value = !!form.occupation;
            break;
        case 4: {
            const remarkItem = questionnaireRefs.remark;
            if (!form.remark) {
                canProceed.value = false;
                break;
            }

            if (
                (Array.isArray(form.remark)
                    ? form.remark.includes('我要补充')
                    : form.remark === '我要补充')
            ) {
                canProceed.value = !!remarkItem?.inputValue?.trim?.();
            } else {
                canProceed.value = true;
            }
            break;
        }
        default:
            canProceed.value = false;
    }
};

watch(
    [
        () => form.buyingFor,
        () => form.insuranceType,
        () => form.occupation,
        () => form.remark,
        () => questionnaireRefs.insuranceType?.inputValue,
        () => questionnaireRefs.remark?.inputValue,
        currentStep
    ],
    updateCanProceed,
    { immediate: true, deep: true }
);

const isStartStep = computed(() => currentStep.value === 0);
const isFinalStep = computed(() => currentStep.value === 4);
const isCompleted = computed(() => currentStep.value === 5);

const backToPreviousStep = () => {
    if (isCompleted.value || demandId.value) uni.navigateBack();
    else if (!isStartStep.value) currentStep.value--;
    else uni.navigateBack();
};

const submit = wrapWithErrorMessage(async () => {
    if (Array.isArray(form.buyingFor)) {
        form.buyingFor = form.buyingFor.filter(Boolean);
    }

    const insuranceItem = questionnaireRefs.insuranceType;
    if (Array.isArray(form.insuranceType)) {
        form.insuranceType = form.insuranceType
            .map(item => item === '其他' ? ('其他|' + insuranceItem?.inputValue || '') : item)
            .filter(Boolean)
    }

    const remarkItem = questionnaireRefs.remark;
    if (form.remark === '我要补充') {
        form.remark = remarkItem?.inputValue || '';
    }
    if(demandId.value) {
        await wrapWithLoadingPrompt(updateRequirement, {
            title: '修改需求中',
            timeoutInMilliseconds: 0,
            pendingTimeInMilliseconds: 1200
        })({...form, demandId: Number(demandId.value)});
    } else {
        await wrapWithLoadingPrompt(submitRequirement, {
            title: '发布需求中',
            timeoutInMilliseconds: 0,
            pendingTimeInMilliseconds: 1200
        })(form);
    }

    currentStep.value = 5;
});

const proceed = () => {
    if (!canProceed.value) {
        if (currentStep.value === 2) {
            const insuranceItem = questionnaireRefs.insuranceType;
            if (
                (Array.isArray(form.insuranceType)
                    ? form.insuranceType.includes('其他')
                    : form.insuranceType === '其他') &&
                !insuranceItem?.inputValue?.trim()
            ) {
                uni.showToast({ title: '请填写保障方向', icon: 'none' });
                return;
            }
        }
        if (currentStep.value === 4) {
            const remarkItem = questionnaireRefs.remark;
            if (
                (Array.isArray(form.remark)
                    ? form.remark.includes('我要补充')
                    : form.remark === '我要补充') &&
                !remarkItem?.inputValue?.trim()
            ) {
                uni.showToast({ title: '请填写补充内容', icon: 'none' });
                return;
            }
        }
        return;
    }

    if (isFinalStep.value) submit();
    else currentStep.value++;
};
</script>

<template>
    <scroll-view scroll-y :class="['requirementContainer', { 'startStep': isStartStep, 'finalStep': isCompleted }]">
        <NavigationBar :hue="isStartStep ? 'white' : 'black'">
            <template #aside>
                <button class="backToPreviousStep" @click="backToPreviousStep" />
            </template>
            发布需求
        </NavigationBar>

        <view class="requirementForm">
            <QuestionnaireFirstStep v-model:currentStep="currentStep" />

            <QuestionnaireItem
                v-model:currentStep="currentStep"
                :step="1"
                v-model="form.buyingFor"
                multiple
                :question="'请问你想为谁购买保险产品？'"
                :options="['自己', '家人', '爱宠', '爱车']"
            />

            <QuestionnaireItem
                ref="bindInsuranceRef"
                v-model:currentStep="currentStep"
                :step="2"
                v-model="form.insuranceType"
                multiple
                :question="'请问你想保障哪个方面的风险？'"
                :options="['医疗','意外','健康','养老金','财富传承','其他']"
            />

            <QuestionnaireItem
                v-model:currentStep="currentStep"
                :step="3"
                v-model="form.occupation"
                :question="'请问您每年的保险费用预算是多少？'"
                :options="['1万以下','1万-3万','3万-5万','10万以上','尚在考虑中']"
            />

            <QuestionnaireItem
                ref="bindRemarkRef"
                v-model:currentStep="currentStep"
                :step="4"
                v-model="form.remark"
                :question="'请问您是否还有其他补充？'"
                :options="['没有补充','我要补充']"
            />

            <QuestionnaireCompleted :demand-id="demandId" v-if="currentStep === 5"  />
        </view>

        <view class="footerButtonContainer" v-if="currentStep > 0 && currentStep < 5">
            <button @click="proceed" :class="{ 'disabled': !canProceed }">
                {{ isFinalStep ? demandId ? '修改需求' : '发布需求' : '下一步' }}
            </button>
        </view>
    </scroll-view>
</template>

<style scoped>
.requirementContainer {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100vh;
    background: linear-gradient(180deg, #02C2FF33 0%, #FFFFFF33 100%) no-repeat top / 100% 630rpx, #FFFFFF;
}
.requirementContainer.startStep {
    background: linear-gradient(180deg, #1BC7EE 0%, #E5F7FC 100%) no-repeat top / 100% 991rpx,
    linear-gradient(180deg, #07C7F2 0%, #DBF8FF 68.48%);
}
.backToPreviousStep {
    width: max-content;
    height: 100%;
    display: flex;
    align-items: center;
}
.backToPreviousStep::before {
    content: '';
    display: inline-block;
    width: 48rpx;
    height: 48rpx;
    background: url("blackArrow.svg") center / contain no-repeat;
}
.startStep .backToPreviousStep::before {
    background-image: url("whiteArrow.svg");
}
.finalStep .backToPreviousStep::before {
    display: none;
}
.requirementForm {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.footerButtonContainer {
    height: 152rpx;
    width: 100vw;
    position: fixed;
    bottom: 0;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-bottom: env(safe-area-inset-bottom);
}

.footerButtonContainer button {
    width: 686rpx;
    height: 104rpx;
    border-radius: 99rpx;
    background: linear-gradient(90deg, #04D7E9 0%, #00AAF2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFF;
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
}

.disabled {
    opacity: 0.3;
}
</style>
