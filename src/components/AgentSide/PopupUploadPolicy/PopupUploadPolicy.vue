<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import NormalPicker from "@/components/NormalPicker/NormalPicker.vue";
import TextInput from "@/components/TextInput/TextInput.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import PolicyDocuments from "@/components/PolicyDocuments/PolicyDocuments.vue";
import { addPolicyDocumentsOfOrder, fetchInsuranceProducts, updatePolicyDocumentsOfOrderV2 } from "@/services/agent";
import { wrapWithLoadingPrompt } from "@/components/ErrorMessage";

interface Props {
    isEditing?: boolean;
    isConversation?: boolean;
    editingPolicyData?: {
        policyId: number;
        orderId: string;
        policyNumber: string;
        price: number;
        productId: string;
        type: string;
        productName: string;
        policyDocuments: any[];
    };
}

const props = withDefaults(defineProps<Props>(), {
    isEditing: false,
    editingPolicyData: undefined,
    isConversation: false
});

const emit = defineEmits<{
    policyAdded: [];
    close: [];
}>();

const form = reactive({
    policyId: 0,
    orderId: '',
    policyNumber: '',
    policyDocuments: [] as {name: string, path: string}[],
    productId: '',
    price: 0,
    type: '',
    productName: ''
});

const resetForm = () => {
    form.policyId = 0;
    form.orderId = '';
    form.policyNumber = '';
    form.policyDocuments = [];
    form.productId = '';
    form.price = 0;
    form.type = '';
    form.productName = '';
};

const isFormValid = computed(() => {
    return form.orderId && form.policyNumber && form.policyDocuments.length > 0 && form.productId && form.price !== undefined && form.price !== null;
});

const insuranceProducts = reactive<Partial<Awaited<ReturnType<typeof fetchInsuranceProducts>>>>({});

const activeInsuranceProductIndex = computed({
    get: () => {
        if (!insuranceProducts.insuranceProducts || !form.productId) return -1;
        return insuranceProducts.insuranceProducts.findIndex(({ id }) => id === form.productId);
    },
    set: (index) => {
        if (insuranceProducts.insuranceProducts && index >= 0 && index < insuranceProducts.insuranceProducts.length) {
            const selectedProduct = insuranceProducts.insuranceProducts[index];
            if (selectedProduct) {
                form.productId = selectedProduct.id;
                form.type = selectedProduct.insuranceType || '';
                form.productName = selectedProduct.productName || '';
            }
        }
    }
});

const orderPrice = computed({
    get: () => {
        if (form.price === 0) {
            return '';
        }
        return String(form.price / 100);
    },
    set: (value) => {
        const numValue = Number(value);
        form.price = isNaN(numValue) ? 0 : Math.round(numValue * 100);
    }
});

const slideUp = ref<InstanceType<typeof SlideUp>>();

const show = async (orderId: string, policyData?: Props['editingPolicyData']) => {
    if (policyData) {
        Object.assign(form, policyData);
    } else {
        resetForm();
        form.orderId = orderId;
    }
    try {
        form.productId = '';
        form.type = '';
        form.productName = '';
        const result = await fetchInsuranceProducts();
        Object.assign(insuranceProducts, result);
        if (props.isEditing && policyData && policyData.productId && insuranceProducts.insuranceProducts) {
            const index = insuranceProducts.insuranceProducts.findIndex(p => p.id == policyData.productId);
            if (index !== -1) {
                activeInsuranceProductIndex.value = index;
            } else {
            }
        }
    } catch (e) {
        if (props.isEditing && policyData) {
            form.productId = policyData.productId;
            form.type = policyData.type;
            form.productName = policyData.productName;
        }
    }

    const confirm = await slideUp.value?.show();
    if (!confirm) {
        return;
    }

    if (props.isEditing) {
        await handleUpdatePolicy();
    } else {
        await handleAddPolicy();
    }
};

const handleAddPolicy = async () => {
    if (!validateFileFormats(form.policyDocuments)) {
        return;
    }
    await wrapWithLoadingPrompt(addPolicyDocumentsOfOrder)(form);
    await uni.showToast({ title: props.isConversation ? '上传保单成功，可在首页我的订单中查看' : '上传保单成功', icon: props.isConversation ? 'none' : 'success' });
    emit('policyAdded');
};

const handleUpdatePolicy = async () => {
    if (!form.policyId) {
        return;
    }

    if (!form.orderId || !form.policyNumber || !form.productId) {
        return;
    }

    if (!validateFileFormats(form.policyDocuments)) {
        return;
    }
    try {
        await wrapWithLoadingPrompt(updatePolicyDocumentsOfOrderV2)({...form});
        await uni.showToast({ title: '更新保单成功' });
        emit('policyAdded');
    } catch (error) {
        console.error("Failed to update policy:", error);
        await uni.showToast({ title: '更新保单失败', icon: 'none' });
    }
};

const validateFileFormats = (policyDocuments: {name: string, path: string}[]): boolean => {
    const invalidFiles = policyDocuments.filter(doc => {
        const fileName = doc.name.toLowerCase();
        const validExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.gif', '.bmp'];
        return !validExtensions.some(ext => fileName.endsWith(ext));
    });

    if (invalidFiles.length > 0) {
        uni.showToast({
            title: '仅支持PDF格式和图片格式的文件',
            icon: 'none'
        });
        return false;
    }
    return true;
};

const handleSave = async () => {
    if (!isFormValid.value) {
        return;
    }

    if (!validateFileFormats(form.policyDocuments)) {
        return;
    }

    slideUp.value?.hide(true);
};

defineExpose({ show });
</script>

<template>
    <SlideUp ref="slideUp">
        <PopupPanel :title="isEditing ? '编辑保单' : '上传保单'" @close="slideUp?.hide()">
            <view class="popupUploadPolicy">
                <NormalPicker
                    class="field"
                    label="产品名称"
                    required
                    v-if="insuranceProducts.insuranceProducts && insuranceProducts.insuranceProducts.length > 0"
                    :range="insuranceProducts.insuranceProducts"
                    range-key="productName"
                    :formatter="(insuranceProduct) => insuranceProduct.productName"
                    v-model="activeInsuranceProductIndex"
                />

                <TextInput
                    class="field"
                    label="保单号"
                    required
                    placeholder="请输入保单号"
                    type="digit"
                    v-model="form.policyNumber"
                />
                <TextInput
                    class="field"
                    label="金额"
                    required
                    placeholder="¥0.00"
                    suffix="元"
                    type="digit"
                    v-model="orderPrice"
                />
                <view class="policyDocuments">
                    <PolicyDocuments v-model="form.policyDocuments" />
                </view>
                <view class="footer">
                    <StyledButton
                        type="primary"
                        size="large"
                        block
                        :disabled="!isFormValid"
                        @click="handleSave"
                    >
                        保存信息
                    </StyledButton>
                </view>
            </view>
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>
.popupUploadPolicy {
    display: flex;
    flex-direction: column;
}

.field {
    position: relative;
    padding: 0 16rpx;
}

.field::after {
    content: '';
    display: block;
    position: absolute;
    bottom: 0;
    left: 40rpx;
    right: 40rpx;
    border-bottom: 1rpx solid rgba(6, 26, 37, 0.10);
    z-index: 1;
}

.policyDocuments {
    padding: 30rpx 40rpx;
}

.footer {
    padding: 24rpx 40rpx;
}
</style>