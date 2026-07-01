import {
    type AxiosInstanceWithAPI as CommonAxiosInstanceWithAPI,
    type Pagination,
    type Location,
    CertificateType, type Pageable, type NullableMembers, UserType, type CommonAPI
} from "@/types/common";
import type {API as AgentAPI, OneOnOneCelebrityConsultationService} from '../agent/http'

export type API = CommonAPI & Pick<AgentAPI, '/agent/cardInfo' | '/order/remarklist' | '/conversationgroup/infolist' | '/product/queryone'> & {
    '/user/login': {
        params: {
            /** 微信小程序手机号认证的临时凭证。不传该字段表示使用游客方式登录，该方式无法获取腾讯IM的相关字段，以及手机号 */
            phone_code?: string
            /** 微信小程序临时登录凭证 */
            js_code: string
            /** 通过邀请二维码或者链接进入小程序 */
            share_uid?: string
            /** 通过邀请名片或者名片海报进入小程序 */
            a_id?: string
        }
        data: {
            /** 数据接口的请求凭证 */
            token: string
            /** 腾讯云即时通信用户ID。游客方式登录时无该字段 */
            im_user_id?: string
            /** 腾讯云即时通信临时凭证。游客方式登录时无该字段 */
            usersig?: string
            /** 用户的id 用于分享上报 */
            u_id: number
        }
    }
    /** 订单发表评价 */
    '/order/remark': {
        params: {
            /** 订单Id */
            order_id: string
            /** 订单评分 */
            score: number
            /** 订单评价 */
            remark: string
            /** 是否匿名 1表示匿名，0表示不匿名 */
            is_hide_name: 0 | 1
        }
        data: void
    }
    /** 用户实名认证。“3号”验证：手机号（通过手机号认证提前获取到）、真实姓名、证件号码（身份证或居住证） */
    '/user/realcheck': {
        params: {
            /** 真实姓名 */
            name: string
            /** 证件号码（身份证或居住证） */
            idCard: string
            /** 证件类型。1 = 身份证；2 = 居住证 */
            id_card_type: CertificateType
        }
        data: void
    }
    /** 获取明星代理人*/
    '/user/agentRecommend': {
        params: Pagination<{
            type: StarAgentSortType
            /** 是否忽略离线状态的代理人 1代表忽略，0代表不忽略*/
            ignore_offline: 0 | 1
        }>
        data: Pageable<Agent> & {
            pagination: {
                /** 不包含3名置顶代理人的总数*/
                uniqTotal: number
            }
        }
    }
    /** 获取保险推荐 */
    '/product/insureRecommend': {
        params: {
            /** 指定保险类型 */
            product_type?: string
        }
        data: {
            /** 代理人ID */
            a_id: number
            /** 产品ID*/
            p_id: number
            /** 保险产品名 */
            product_name: string
            /** 保险产品封面 */
            product_img_url: string[]
            /** 推荐理由 */
            recommendReason: {
                /** 相关指标: 例：您的保障指数 */
                text: string
                /** 指标依据: 例：小于平均值*/
                highLight: string
            }[]
            /** 匹配度： 0.96 对应 96% */
            mate_degree: number
            /** 保险代理人 */
            agent: {
                /** 代理人名称 */
                name: string
                /** 代理人头像 */
                bus_card_url: string
                /** 代理人腾讯im账号*/
                im_user_id: string
            }
        }[]
    }
    /** 获取1v1专家咨询列表 */
    '/product/one2oneRecommend': {
        params: void
        data: OneOnOneCelebrityConsultationService[]
    }
    /** 创建限免订单 在购买/咨询 免费/限免的项目，不需支付但需要创建订单*/
    '/order/createConsultOrder': {
        params: {
            /** 咨询/产品ID */
            p_id: number
        }
        data: void
    }
    /** 获取浏览过的产品历史记录*/
    '/product/recordlist': {
        params: Pagination
        data: Pageable<{
            /** 产品ID*/
            id: number
            /** 产品名称*/
            product_name: string
            /** 产品图片*/
            product_img_url: string[]
        }>
    }
    /** 获取首页的数据信息*/
    '/user/main': {
        params: void
        data: {
            /** 附近代理人的数量*/
            cityAgentNum: number | null
            /** 推荐明星代理人*/
            recommendAgent: Agent[]
            /** 推荐保险产品*/
            recommendInsure: {
                /** 保险产品类型 例：身故险、意外险 */
                insure_type: string
                /** 产品匹配度*/
                mate_degree: number
                /** 产品相关属性*/
                product: {
                    /** 产品ID*/
                    p_id: number
                    /** 产品图片*/
                    product_img_url: string[] | null
                    /** 产品名称*/
                    product_name: string | null
                }
            }[]
            /** 用户相关信息*/
            userInfo: UserInfo & {
                /** 完成保障指数测试的人数*/
                check_assure_score_uv: number | null
            }
            /** 每日福利*/
            dayWelfare: {
                /** 用户当天是否领取 1表示已领取 */
                is_receive?: 0 | 1
                /** 产品相关属性*/
                product: {
                    /** 代理人 */
                    agent: {
                        /** 代理人姓名 */
                        name: string
                        /** 代理人的腾讯云IM即时通信用户ID */
                        im_user_id: string
                    }
                    /** 保险产品名称 例：长相伴终身寿险 */
                    product_name: string
                }
            }
            /** 系统通知 */
            notification: {
                /** 系统消息 */
                msg: string
                /** 系统消息链接 */
                link: string
            }
        }
    }
    /** 领取每日福利 */
    '/product/receiveWelfare': {
        params: void,
        data: void
    }
    /** 获取【我的】页面的数据*/
    '/user/personal': {
        params: void
        data: {
            /** 用户信息*/
            userInfo: UserInfo,
            /** 进行中、待评价订单数量信息*/
            orderInfo: {
                /** 待评价订单数量*/
                notremark_cot: number
                /** 进行中订单数量*/
                inprocess_cot: number
            }
        }
    }
    '/user/assuremain': {
        params: void
        data: {
            userInfo: Pick<UserInfo, 'assure_rate' | 'assure_score' | 'insure_cot' | 'nickname'>
            weakRecommend: {
                /** 推荐的保险类型 例：重疾险 / 医疗险 */
                insure_type: string,
                recommendAgent: {
                    /** 代理人Id */
                    im_user_id: string
                    /** 代理人姓名 */
                    name: string,
                    /** 代理人头像url */
                    bus_card_url: string,
                    /** 代理人服务评分*/
                    service_score: string,
                    /** 代理人的标签*/
                    tags: string[]
                }
            }[]
        }
    }
    /** 更新位置信息*/
    '/user/updatelocation': {
        params: Location
        data: {
            /** 用户所在省份*/
            province: string
            /** 用户所在城市*/
            city: string
        }
    }
    /** 需求问卷提交*/
    '/userneed/submit': {
        params: {
            /** 为谁购买保险*/
            insured_people: string
            /** 购买保险类型*/
            insure_type: string
            /** 保险类型*/
            budget: string
            /** 补充内容 */
            other: string
        }
        data: void
    }
    /** 添加保单*/
    '/userinsure/add': {
        params: AllowModifiedPolicyInfo
        data: void
    }
    /** 产品关键字模糊搜索*/
    '/service/proudct/sugrec': {
        params: Pagination<{
            /** 当前搜索字段 例：保险公司*/
            need_column: string,
            /** 搜索关键字 例：东吴人寿保险*/
            key: string,
            /** 当前筛选条件*/
            addicondition: {
                /** 保险公司*/
                insure_company_name?: string
                /** 产品名称*/
                product_name?: string
                /** 险种*/
                insure_type?: string
            }
        }>
        /** 搜索内容*/
        data: Pageable<string>
    }
    /** 保单列表*/
    '/userinsure/querybyuid': {
        params: void
        data: Policy[]
    }
    /** 保单详情*/
    '/userinsure/queryone': {
        params: {
            /** 保单ID*/
            id: number
        }
        data: Policy
    }
    /** 保单文件识别*/
    '/service/recognizeInsurance': {
        params: {
            url: string
        }
        data: Partial<Exclude<Policy, 'id' | 'notes' | 'doc' | 'policySource'>>
    }
    /** 删除保单*/
    '/userinsure/del': {
        params: {
            /** 保单id*/
            id: string
        },
        data: void
    }
    /** 修改保单*/
    '/userinsure/update': {
        params: Partial<AllowModifiedPolicyInfo> & {
            id: number
        }
        data: void
    }
    /** 更新用户信息*/
    '/user/updateInfo': {
        params: Partial<Pick<UserInfo, 'nickname' | 'avatar' | 'phone' | 'name' | 'id_card'> & UserSupplementaryInfo>
        data: void
    }
    '/user/info': {
        params: void
        data: {
            phone: string | null
            /** 证件号码 */
            id_card: string | null
        } & NullableMembers<Pick<API['/user/realcheck']['params'], 'name' | 'id_card_type'>>
    }
    /** 为代理人的某个印象点赞*/
    '/agent/impress/like': {
        params: ImpressionLike
        data: void
    }
    /** 取消代理人的某个印象点赞*/
    '/agent/impress/cancellike': {
        params: ImpressionLike
        data: void
    }
    /** 获取用户的补充资料信息*/
    '/user/additionalinfo': {
        params: void
        data: UserSupplementaryInfo
    }
    /** 查询是否有代理人接下已发布的需求 */
    '/userpopup/getone': {
        params: void
        data: {
            /** 是否需要继续轮询。0 否，1 是 */
            need_poll: 0 | 1
            /** 已接下需求的代理人信息 */
            popup: {
                popup_id: number
                /** 代理人的基本信息 */
                agent: Pick<Agent, 'name' | 'avatar' | 'service_score' | 'service_uv' | 'tags' | 'im_user_id' | 'user_type' | 'check_status' | 'a_id'>
                /** 代理人的打招呼 */
                content: string
            } | null
        }
    }
    /** 回复代理人接单的弹窗 */
    '/userpopup/reply': {
        params: Pick<NonNullable<API['/userpopup/getone']['data']['popup']>, 'popup_id'> & {
            /** 1 = 同意派单，2 = 拒绝派单 */
            reply_type: 1 | 2
        }
        data: void
    }
    /** 需求管理列表 */
    '/userneed/user_list': {
        params: void
        data: Demand[]
    }
    /** 删除单个需求 */
    '/userneed/del': {
        params: {
            need_id: number
        }
        data: void
    }
    /** 修改单个需求*/
    '/userneed/update': {
        params: {
            /** 为谁购买保险*/
            insured_people: string
            /** 购买保险类型*/
            insure_type: string
            /** 保险类型*/
            budget: string
            /** 补充内容 */
            other: string
            /** 需求id */
            need_id: number
        }
        data: void
    }
    /** 需求结束 */
    '/userneed/close_need': {
        params: {
            need_id: number
            status: number
        }
        data: void
    }
}

export enum StarAgentSortType {
    /** 按评分降序排列*/
    InDescendingOrderOfScore = 1,
    /** 按距离升序排列*/
    InAscendingOrderOfDistance = 2,
    /** 按服务人数降序排列*/
    InDescendingOrderOfServiceCount = 3
}

export type Policy = {
    /** 保单ID*/
    id: string
    /** 保险类型*/
    insure_type: string
    /** 被保人姓名*/
    insured_name: string
    /** 被保人与本人关系*/
    relation: string
    /** 保险名称*/
    product_name: string
    /** 身份证*/
    id_card: number
    /** 保险公司*/
    insure_company_name: string
    /** 缴费方式*/
    pay_type: string
    /** 缴费时长*/
    pay_during_year: string
    /** 保费,单位元*/
    premium: string
    /** 保额，单位元*/
    insure_amount: string
    /** 生效日期*/
    effective_date: string
    /** 截止日期*/
    deadline: string
    /** 保单号*/
    insure_id: string
    /** 个人备注*/
    notes: string
    /** 保单图片与文件*/
    doc: string[]
    /** 保单来源*/
    policySource: string
}

export type Agent = {
    /** 代理人ID*/
    a_id: number
    /** 代理人的腾讯云IM即时通信用户ID */
    im_user_id: string
    /** 代理人头像*/
    avatar: string | null
    /** 代理人名称*/
    name: string
    /** 代理人评分。例："3.50" */
    service_score: string | null
    /** 用户对代理人的评价*/
    tags: string[] | null
    /** 从业年限*/
    work_year: number | null
    /** 服务客户数量。例："981" */
    service_uv: string | null
    /** 用户类型*/
    user_type: UserType
    /** 代理人所在位置经度。例："114.058000" */
    longitude: string
    /** 代理人所在位置纬度。例："22.542800" */
    latitude: string
    /** 代理人距离用户的距离。单位：千米。例：13.146944252505808 */
    distance: number
    /** 专业认证状态 */
    check_status: number
    /** 实名认证状态 */
    id_card_type: number
}
type AllowModifiedPolicyInfo = Pick<Policy, 'insure_type' | 'insured_name' | 'relation' | 'product_name' | 'deadline' |
    'insure_company_name' | 'pay_type' | 'pay_during_year' | 'premium' | 'insure_amount' | 'effective_date' |
    'insure_id' | 'notes' | 'doc'>  & {id_card: string}

export type UserInfo = {
    /** 用户身份证*/
    id_card: string | null
    /** 用户姓名*/
    name: string | null
    /** 用户昵称*/
    nickname: string | null
    /** 用户头像*/
    avatar: string | null
    /** 用户保障指数*/
    assure_score: number | null
    /** 用户五个类型的保障值,最大值为10*/
    assure_rate: Record<"重疾险" | "医疗险" | "身故险" | "意外险" | "年金险", number>
    /** 用户手机号码*/
    phone: string
    /** 省份*/
    province: string | null
    /** 城市*/
    city: string | null
    /** 经度*/
    longitude: string | null
    /** 维度*/
    latitude: string | null
    /** 已有保单数量*/
    insure_cot: number
    /** 用户id */
    u_id: number
    /** 实名认证用的是身份证还是居住证 1身份证 2居住证 */
    id_card_type: number | null
    /** 专业认证状态 */
    check_status: number | null
}

export type UserSupplementaryInfo = {
    /** 年收入 例："10-30万" */
    annual_income: string | null
    /** 社保 */
    social_security: string | null
    /** 商业医疗保险 */
    commercial_medical_insurance: string | null
    /** 海外医疗保险 */
    overseas_medical_insurance: string | null
    /** 每月基本生活支出 例："0.5-1万"*/
    monthly_basic_living_expenses: string | null
    /** 预期子女教育费用 例："10-30万"*/
    expected_child_education_expenses: string | null
    /** 预期父母抚养费 例："10-30万"*/
    expected_parent_support_expenses: string | null
    /** 教育金需求——每年子女的教育花费 例："10-30万"*/
    yearly_child_education_expenses: string | null
    /** 养老金需求——每年的养老金准备 例："10-30万"*/
    yearly_olde_age_expenses: string | null
    /** 家庭负债 例："10-30万"*/
    household_debt: string | null
    /** 年金保障总金额 单位：元，例："4000"*/
    had_annuity_amount: string | null
    /** 期望月领取金额 单位：元，例："4000"*/
    expected_month_receive_amount: string | null
}

export type ImpressionLike = {
    /** 代理人ID*/
    a_id: number
    /** 印象ID*/
    impression_id: number
}

export type Demand = {
    /** 需求ID*/
    need_id: number
    /** 用户ID*/
    u_id: number
    /** 保险对象*/
    insured_people: string
    /** 需求类型*/
    insure_type: string
    /** 保险预算*/
    budget: string
    /** 补充内容*/
    other: string
    /** 需求状态 1开放，2对接中-未沟通 3对接中-沟通中，4结束-交易失败  5-结束-交易成功*/
    status: 1 | 2 | 3 | 4 | 5
    /** 是否删除*/
    is_delete: string
    /** 发布时间 */
    insert_time: string
}

export type DemandChildren = {
    demandId: number
    userId: number
    buyingFor: string
    insuranceType: string
    publishTime: string
    occupation: string
    remark: string
    demandStatus: 1 | 2 | 3 | 4 | 5
    shouldNotify: boolean
    index: number
}

export type AxiosInstanceWithAPI = CommonAxiosInstanceWithAPI<API>
