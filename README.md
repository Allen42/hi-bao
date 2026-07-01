# Hi保应用

### 项目概要

- 编程语言：[ECMAScript](https://www.ecma-international.org/publications-and-standards/standards/ecma-262/)、[TypeScript](https://www.typescriptlang.org)
- 其他语言：HTML5、CSS
- 项目工程：[Vite](https://vitejs.dev)、[ESBuild](https://esbuild.github.io)
- 前端框架：[Vue.js](https://vuejs.org)、[uni-app](https://uniapp.dcloud.net.cn)
- 模拟数据：[Mock.js](http://mockjs.com)
- 代码托管平台：[Tencent Coding](https://coding.net/)
- UI工具：[Google Figma](https://www.figma.com/)
- 包管理器：[NPM](https://www.npmjs.com)
- 项目工具：[Node.js](https://nodejs.org)
- 代码版本控制：[Git](https://git-scm.com)

## 基本约定

###  CSS z-index

具体根据需求考量，如果浮动组件A显示期间，另有交互产生的组件B需要覆盖A，则A不应该设置太大的 z-index

带遮罩的组件通常本身内容越简单，z-index 应该越大。因为带越多的内容和交互，越有可能有更多覆盖在上面的内容。

- 页面内浮动组件（如浮动按钮，这类元素通常无遮罩） z-index 小于100(尽量从1用起)
- 全屏层 z-index = 100
- 对话框 z-index = 500
- 底部弹出框 z-index = 1000
- Toast z-index = 1500

### Mock 数据

启动 Mock 数据服务：`npm run mock`

模拟数据文件放在项目根目录下的 mock 目录内，都是 JSON 文件。文件的路径与接口路径相同。
例：接口地址 http://localhost/api/aaa => mock/api/aaa.json 文件。

日常开发时，可通过修改项目根目录下 mock 目录内的数据文件的值，来调试功能，但不要提交临时改动到 Git 。
仅当后端接口的返回数据有新增字段、字段类型或结构发生变化时，才需要更新模拟数据文件。

当接口字段新增或变更时，应更新 mock 目录内的对应数据字段，并提交 Git。

当完成一个新接口的数据联调后，也应该新增一个该接口的响应数据存放到 mock 目录内，并提交 Git。

### TypeScript 类型系统

项目下的 src/types 目录存放所有接口的URL、请求参数和返回值的类型定义。通过给 Axios 实例重新设置类型，将 Axios 的请求函数调用后的
返回值类型自动匹配到 types 目录中的类型定义。详情见 src/types/common.ts 文件。
项目中采用全类型校验，不使用显式或隐式 any 类型。在提交代码或合并代码后，即将推送代码前请使用 `npm run type-check` 
彻底检查项目类型，确认通过检查后，再推送代码，避免个人的类型错误通过远程仓库传染给其他同事，导致其他同事无法构建和发布小程序。

### 风格指南
1. pages下的文件命名为全小写，多个单词用连字符-连接
   1. 首页：`pages/home/index`
   2. 我的订单: `pages/my-orders/index`
   3. 关于我们: `pages/about-us/index`
2. components下的文件夹命名为PascalCase式
   1. 商品单项: `components/ProductItem/ProductItem`
   2. 海报弹窗: `components/PopupPoster/PopupPoster`
3. 图片跟图标资源应该放在相关组件的目录下，图标尽量用矢量格式的svg
   1. 商品单项图标: `components/ProductItem/icon.svg`
   2. 海报弹窗关闭图标: `components/PopupPoster/close.svg`
4. 组件在template下的名称为PascalCase式
   1. ProductItem组件：`<ProductItem />`
   2. PopupContainer组件: `<PopupContainer>文字内容</PopupContainer>`

### 构建插件
该项目使用uniapp CLI的方式创建，项目中包含需要发布到代理人端和客户端两个小程序的代码，
因此会有两个小程序AppId、两份小程序的页面配置、两份小程序的启动模式配置。
这样处理是为了复用两个端的相同组件和共用逻辑，避免改动统一的样式风格和组件逻辑时，需要在两个项目下重复编码和提交代码。

项目目录下的 plugins 目录存放项目的自定义插件，通过使用自定义的uniapp插件，在构建时生成两份产物。
使用 `npm run dev:mp-weixin:client` 和 `npm run dev:mp-weixin:agent` 可以构建生成相应端的产物。

另外，随着后续小程序的代码量增长和依赖的静态资源增加，构建产出的产物体积可能会超过小程序包体积限制。
即使使用分包，但可能无法完全避免页面中的资源太多。因此有2个插件用于解决体积问题，将静态资源的引用地址变基到
线上对象存储等服务，并配置小程序的忽略项清单，进一步减小包体积。

### 项目脚本
项目根目录下的 scripts 目录存放脚本代码，部分脚本用于简化上传静态资源和发布小程序的操作，
避免手工操作导致效率低下，容易出错或需要上手学习的成本。这些脚本可能依赖项目根目录的 .env 环境变量配置文件。

使用自定义配置时，不要直接修改 .env 文件，应该复制出一份同名，且带 .local 后缀的文件，.local 文件会和原文件同时生效，
且变量的优先级高于原文件。Git 忽略清单已经加下 .local 文件，因此不会因误操作而提交配置文件。

### 持续集成
项目在 [Coding](https://coding.net/) 平台上使用持续集成发布小程序，底层使用 miniprogram-ci 工具。通过使用该工具，将小程序的体验版
始终设置在 CI 机器人的推送版本，避免各个开发者手动发布体验版后，需要记得切换小程序的体验版指向。偶尔忘记切换体验版而
导致耽误时间，并且将发布过程自动化有助于提高效率和减少手工错误。

开发提交代码后，为了触发小程序发布对应端的版本，需要使用
Git Tag 进行打标签操作。使用 **0.1.3.agent.1** 类型的版本号用于发布代理人端版本，使用 **0.1.3.client.1** 类型的版本号
用于发布客户端的版本。使用轻量的标签时，小程序的版本描述使用的是对应 Git Commit 的提交消息。如果需要设置另外的版本描述文本，
则应该使用注释标签，则使用的注释标签的消息用于小程序版本描述。