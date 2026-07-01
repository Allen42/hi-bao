import { createSSRApp } from "vue";
import App from "./App.vue";
export function createApp() {
    const app = createSSRApp(App);
    return {
        app,
    };
}

let _duration = 0
uni.addInterceptor('showToast', {
    invoke({duration = 1500}) {
        _duration = duration
    },
    async returnValue(result) {
        await Promise.resolve(result)
        await new Promise(resolve => setTimeout(resolve, _duration))
    }
});