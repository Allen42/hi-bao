import type {AxiosInstance, AxiosRequestConfig} from "axios";
import type {InjectionKey} from "vue";

export interface ResponseData<T = any> {
    statusCode: number
    error: string
    data: T
}

export interface AxiosInstanceWithAPI<API extends Record<string, Record<'params' | 'data', any>>> extends AxiosInstance {
    <URL extends keyof API>(url: URL, config?: Omit<AxiosRequestConfig, 'params'> & Record<'params', API[URL]['params']>): Promise<API[URL]['data']>
    get<URL extends keyof API>(url: URL, config?: Omit<AxiosRequestConfig, 'params'> & Record<'params', API[URL]['params']>): Promise<API[URL]['data']>
    post<URL extends keyof API>(url: URL, data?: API[URL]['params'], config?: AxiosRequestConfig<API[URL]['params']>): Promise<API[URL]['data']>
}

export type UnwrapInjectionKey<T extends InjectionKey<any>> = T extends InjectionKey<infer U> ? U : T

export type Pageable<T extends any> = {
    pagination: {
        /** 数据总数*/
        total: string
    }
    list: T[]
}

export type Pagination<T extends object = object> = T & {
    /** 第几页。current >= 1 */
    current: number
    /** 分页大小。pageSize >= 1 */
    pageSize: number
}

export type Location<T extends object = object> = T & {
    /** 经度*/
    longitude: string
    /** 纬度*/
    latitude: string
}

export enum CertificateType {
    IdentityCard = 1,
    ResidentialPass = 2
}

export enum UserType {
    /** 普通用户*/
    NormalUser = 0,
    /** 初级会员*/
    BasicMember = 1,
    /** 高级会员*/
    AdvancedMember = 2,
    /** 超级会员*/
    SuperMember = 3
}

export type MembershipType = Exclude<UserType, UserType.NormalUser>

export type NonNullableMembers<T extends object> = {
    [key in keyof T]: NonNullable<T[key]>
}

export type NullableMembers<T extends object> = {
    [key in keyof T]: T[key] | null
}

export type CommonAPI = {
    /** 获取订单列表 */
    '/order/list': {
        params: Pagination<{
            /** 筛选订单状态 */
            subStatus: OrderStatusFilterType
        }>
        data: Pageable<CommonAPI['/order/orderdetail']['data']>
    }
    /** 获取订单详情 */
    '/order/orderdetail': {
        params: {
            /** 订单编号 */
            order_id: string
        }
        data: {
            /** 订单编号 */
            order_id: string
            /** 订单创建时间 */
            insert_time: string
            /** 订单状态 */
            status: OrderStatus
            /** 订单类型 */
            type: OrderType
            /** 用户信息 */
            user: {
                /** 用户ID */
                u_id: number
                /** 即时通信用户ID */
                im_user_id: string
                /** 用户昵称 */
                nickname: string | null
            }
            /** 代理人信息 */
            agent: {
                /** 代理人Id */
                a_id: number
                /** 代理人腾讯im账号 */
                im_user_id: string
                /** 代理人姓名 */
                name: string | null
            }
            /** 订单评分。0-5分。例：“3.5” */
            score: string | null
            /** 保单金额，单位：分（人民币） */
            price: number | null
            /** 订单内包含的商品，对话订单可能没有包含商品 */
            product?: {
                /** 产品名称 */
                product_name: string
                /** 产品封面 */
                product_img_url: string[]
                /** 产品价格，单位：分（人民币） */
                price: number | null
            }
            /** 产品ID */
            p_id: number | null
            /** 评价内容 */
            remark: string | null
            /** 评价时间。例："2024-09-04T05:22:04.000Z" */
            remark_time: string | null
            /** 剩余评价次数 */
            remark_remain_update_cot: number
            /** 保单号 */
            insure_id: string
            /** 保单文档 */
            insure_doc: {
                name: string
                url: string
            }[] | null
            /** 保单文档上传时间 */
            insure_doc_upload_time: string
            /** 当前订单是否已被打赏： 一个订单仅能打赏一次，true表示已打赏 */
            is_reward: boolean
            /** 是否匿名 1表示匿名，0表示不匿名 */
            is_hide_name: 0 | 1
            /** 关联号 */
            reference_id: number
            insure_info: {
                id: number
                /** 保单号 */
                insure_id: string
                /** 保单文档 */
                insure_doc: {
                    name: string
                    url: string
                }[]
                type: string
                product_name: string
                p_id: number | null
                price: number | null
                /** 订单编号 */
                order_id: string
                insure_doc_upload_time: string
            }[]
        }
    }
    /** 查询是否产生了对话订单 */
    '/order/current': {
        params: CommonAPI['/order/finish']['params']
        data: {
            order_id: string
            type: OrderType
            need_id: number
        }
    }
    /** 完成对话订单 */
    '/order/finish': {
        params: {
            /** 代理人的腾讯云IM即时通信用户ID */
            a_im_user_id: string
            /** 客户的腾讯云IM即时通信用户ID */
            u_im_user_id: string
        }
        data: void
    }
    /** 支付接口*/
    '/pay/prepay': {
        params: {
            /** 会员购买*/
            order_type: PaymentPurpose.MembershipActivation
            /** 套餐ID*/
            good_id: number
        } | {
            /** 代理人产品购买*/
            order_type: PaymentPurpose.AgentProductPurchase
            /** 订单ID 订单支付相关必填 在购买1v1专家咨询或者与产品购买相关时选填 */
            order_id?: string
            /** 产品ID：在购买1v1专家咨询或者与产品购买相关时必填 */
            p_id?: number
        } | {
            order_type: PaymentPurpose.TippingForAgent
            /** 打赏的代理人ID*/
            to_a_id: number
            /** 打赏金额 单位：分*/
            price: number
            /** 打赏的订单ID */
            order_id: string
        },
        data: Pick<UniApp.RequestPaymentOptions, 'timeStamp' | 'nonceStr' | 'package' | 'signType' | 'paySign'>
    }
    /** 获取小程序二维码*/
    '/service/getQRCode': {
        params: {
            /** 平台类型： 1代表代理人端 2代表客户端*/
            platform_type: 1 | 2
            /** 二维码连接所进入的页面路径 非必填 默认为pages/index/index*/
            path?: string
            /** 二维码连接携带的参数 参数最大长度为32位，仅支持数字，大小写英文以及部分特殊字符*/
            params?: Record<string, string>
        }
        /** 生成的小程序二维码图片路径 */
        data: string
    }
    '/service/feedback': {
        params: {
            /** 反馈/举报的类型 例：欺诈，传播不实信息*/
            type: string
            /** 建议与说明 */
            detail?: string
        },
        data: void
    }
    '/service/feedback_v2': {
        params: {
            msg: {
                type: string
                sec_type: string
            }[],
            /** 反馈图片 */
            imgs: string
            phone: string
            /** 微信号/邮箱 */
            contact: string
            /** 问题详情 */
            description: string
            /** 期望的处理方式 */
            process_mode: string
        },
        data: void
    }
    /** 获取是否关注公众号 */
    '/mp/info': {
        params: void
        data: {
            subscribe: number
        }
    }
}

export enum OrderStatusFilterType {
    /** 全部 */
    All = 0,
    /** 进行中 */
    Processing = 1,
    /** 待评价 */
    PendingEvaluated = 2,
    /** 已完成 */
    Finished = 3,
    /** 已关闭 */
    Closed = 4
}

export enum OrderStatus {
    /** 待支付 */
    PendingPayment = 0,
    /** 进行中 */
    Processing = 1,
    /** 待上传保单 */
    PendingUploadedPolicy = 2,
    /** 已完成 */
    Finished = 3,
    /** 已关闭 */
    Closed = 4,
    /** 已评价 */
    Reviewed = 5
}

export enum OrderType {
    /** 对话订单 */
    Dialogue = 1,
    /** 服务订单 */
    Service = 2,
    /** 购买订单 */
    Purchase = 3,
}

export enum PaymentPurpose {
    /** 会员购买*/
    MembershipActivation = 1,
    /** 代理人产品购买*/
    AgentProductPurchase = 2,
    /** 打赏*/
    TippingForAgent = 3
}
