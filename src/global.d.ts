declare namespace wx {
    function canIUse(key: string): boolean;

    function requestMerchantTransfer(options: {
        mchId: string;
        appId: string;
        package: string;
        success?: (res: any) => void;
        fail?: (res: any) => void;
    }): void;

    function getAccountInfoSync(): {
        miniProgram: {
            appId: string;
        };
    };

    function showModal(options: {
        content: string;
        showCancel: boolean;
    }): void;
}
