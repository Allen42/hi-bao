import child_process from "node:child_process";
import readline from "node:readline/promises";
import {fileURLToPath} from "node:url";
import path from 'node:path'
import os from 'node:os'
import fs from 'node:fs'
import dotenv from "dotenv";

dotenv.config({path: ['.env.local', '.env']})
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
})

const filePath = path.resolve(os.homedir(), '.hi_bao.build.json')
if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, JSON.stringify({}))
const {lastVersionNumber = '1.0.0', lastDescription = ''} = JSON.parse(fs.readFileSync(filePath, 'utf8'))

const versionNumber = await (() => {
    const promise = rl.question('请输入要发布的版本号：')
    rl.write(lastVersionNumber)
    return promise
})()
const description = await (() => {
    const promise = rl.question('请输入版本的概要信息：')
    rl.write(lastDescription)
    return promise
})()
rl.close()
fs.writeFileSync(filePath, JSON.stringify({lastVersionNumber: versionNumber, lastDescription: description}))

const {WECHAT_WEB_DEV_TOOLS_CLI_PATH} = process.env
const projectOutputPath = fileURLToPath(new URL('../dist/build/mp-weixin', import.meta.url))
const command = `"${WECHAT_WEB_DEV_TOOLS_CLI_PATH}" upload --lang zh --project "${projectOutputPath}" --version ${versionNumber} --desc "${description}"`
child_process.execSync(command, {stdio: 'inherit'})