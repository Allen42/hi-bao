import child_process from "node:child_process";
import {fileURLToPath} from "node:url";
import dotenv from "dotenv";

dotenv.config({path: ['.env.local', '.env']})
const {WECHAT_WEB_DEV_TOOLS_CLI_PATH} = process.env
const projectOutputPath = fileURLToPath(new URL('../dist/build/mp-weixin', import.meta.url))
const command = `"${WECHAT_WEB_DEV_TOOLS_CLI_PATH}" preview --lang zh --project "${projectOutputPath}" --qr-format terminal --qr-size small`
child_process.execSync(command, {stdio: 'inherit'})