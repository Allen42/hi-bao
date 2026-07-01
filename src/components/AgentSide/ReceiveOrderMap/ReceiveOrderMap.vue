<script setup lang="ts">
import {computed, onMounted, reactive, ref} from "vue";
import {fetchNearbyUnreceivedRequirements} from "@/services/agent";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";
import {wrapWithErrorMessage} from "@/components/ErrorMessage"
import locationIcon from "./location.png";
import anchor from "./anchor.png";
import defaultAvatar from "./defaultAvatar.svg";
import profilePhotoBackground from "./profilePhotoBackground.png";
import underPoint from "./underPoint.png";
import PopupCustomerInfo from "@/components/AgentSide/ReceiveOrderMap/PopupCustomerInfo.vue";

type NearbyUnreceivedRequirements = Awaited<ReturnType<typeof fetchNearbyUnreceivedRequirements>>
const props = withDefaults(defineProps<{
    isRadarOn?: boolean
    nearbyUnreceivedRequirements: NearbyUnreceivedRequirements
}>(), {
    isRadarOn: true
})

const location = reactive({longitude: 0, latitude: 0})
const showCustomerInfoId = ref(0)
const selectCustomer = computed(() => {
    return props.nearbyUnreceivedRequirements.requirements?.find(item => item.userAccountId === showCustomerInfoId.value) ||
        {} as NearbyUnreceivedRequirements['requirements'][number]
})
const markers = computed(() => {
    const {longitude, latitude} = location
    const {isRadarOn, nearbyUnreceivedRequirements} = props
    const personalMarkers = {id: 0, longitude, latitude, width: uni.upx2px(56), height: uni.upx2px(56), iconPath: locationIcon}
    const nearbyCustomerMarkers = isRadarOn ? (nearbyUnreceivedRequirements.customerMarkers?.map(item => {
        return {...item, alpha: 1, width:1, height: 1, customCallout: {display: 'ALWAYS' as const, anchorX: 0, anchorY: 0}, iconPath: anchor}
    }) || []) : []
    return [...nearbyCustomerMarkers, personalMarkers]
})

const isValidChinaLocation = (longitude: number, latitude: number): boolean => {
    const minLng = 73.66
    const maxLng = 135.05
    const minLat = 3.86
    const maxLat = 53.55

    return longitude >= minLng &&
        longitude <= maxLng &&
        latitude >= minLat &&
        latitude <= maxLat
}

const isValidLocation = (longitude: number, latitude: number): boolean => {
    return typeof longitude === 'number' &&
        typeof latitude === 'number' &&
        longitude !== 0 &&
        latitude !== 0 &&
        !isNaN(longitude) &&
        !isNaN(latitude) &&
        isValidChinaLocation(longitude, latitude)
}

onMounted(wrapWithErrorMessage(async () => {
    try {
        const locationResult = await wrapWithAuthorizationPrompt(() =>
            new Promise<any>((resolve, _) => {
                uni.getLocation({
                    type: 'gcj02',
                    success: (res) => {
                        console.log('获取位置成功:', res);

                        if (res && isValidLocation(res.longitude, res.latitude)) {
                            resolve(res);
                        } else {
                            console.error('获取到的经纬度无效或不在中国范围内:', res);
                            const defaultLocation = {
                                longitude: 116.4074,
                                latitude: 39.9042
                            }
                            const lastLocation = uni.getStorageSync('lastValidLocation')
                            if (lastLocation && isValidLocation(lastLocation.longitude, lastLocation.latitude)) {
                                resolve(lastLocation)
                            } else {
                                resolve(defaultLocation)
                            }
                        }
                    },
                    fail: (err) => {
                        console.error('获取位置失败:', err);
                        const lastLocation = uni.getStorageSync('lastValidLocation')
                        if (lastLocation && isValidLocation(lastLocation.longitude, lastLocation.latitude)) {
                            resolve(lastLocation)
                        } else {
                            resolve({
                                longitude: 116.4074,
                                latitude: 39.9042
                            })
                        }
                    }
                });
            })
        )();

        if (locationResult && isValidLocation(locationResult.longitude, locationResult.latitude)) {
            Object.assign(location, locationResult);
            uni.setStorageSync('lastValidLocation', {
                longitude: locationResult.longitude,
                latitude: locationResult.latitude
            });
        } else {
            console.warn('Location data not available, using default location.');
            const defaultLocation = {
                longitude: 116.4074,
                latitude: 39.9042
            }
            Object.assign(location, defaultLocation);
        }
    } catch (error) {
        console.error('Location setup failed after authorization prompt:', error);
        const defaultLocation = {
            longitude: 116.4074,
            latitude: 39.9042
        }
        Object.assign(location, defaultLocation);
    }
}));
</script>

<template>
    <view class="receiverOrderMap">
        <map
            :markers="markers" class="map" :longitude="location?.longitude || 116.4074" :latitude="location?.latitude || 39.9042"
            :scale="13" @tap="showCustomerInfoId = 0" @callouttap.stop="showCustomerInfoId = $event.detail.markerId"
        >
            <cover-view slot="callout">
                <template v-for="({userAccountId, profilePhoto}) in (nearbyUnreceivedRequirements.requirements || [])" :key="userAccountId">
                    <cover-view class="profilePhotoContainer" :marker-id="userAccountId">
                        <cover-view v-for="index in 15" :key="index" />
                        <cover-image class="bubble" :src="profilePhotoBackground" />
                        <cover-image class="profilePhoto" :src="profilePhoto || defaultAvatar" />
                        <cover-image class="underPoint" v-if="showCustomerInfoId === userAccountId" :src="underPoint" />
                    </cover-view>
                </template>
            </cover-view>
        </map>
        <PopupCustomerInfo class="popupCustomerInfo" v-if="showCustomerInfoId" :selectCustomer="selectCustomer" />
    </view>
</template>

<style scoped>
.receiverOrderMap {
    position: relative;
    width: 100%;
    height: 100%;
}
.map {
    width: 100%;
    height: 100%;
}
.profilePhotoContainer {
    position: relative;
    padding: 20rpx;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
}
.popupCustomerInfo {
    position: absolute;
    top: 100rpx;
    left: 50%;
    transform: translateX(-50%);
    z-index: 100;
}
.bubble {
    position: absolute;
    left: 50%;
    bottom: 10rpx;
    transform: translateX(-50%);
    width: 64rpx;
    height: 70rpx;
    z-index: 5;
}

.profilePhoto {
    width: 56rpx;
    height: 56rpx;
    border-radius: 50%;
    z-index: 10;
    background: #c1c7c9;
}

.underPoint {
    position: absolute;
    left: 50%;
    bottom: 0;
    transform: translateX(-50%);
    width: 27rpx;
    height: 12rpx;
    z-index: 1;
}
</style>