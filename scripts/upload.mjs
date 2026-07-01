import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from "node:url";
import COS from 'cos-nodejs-sdk-v5'
import dotenv from 'dotenv'
dotenv.config({path: ['.env.local', '.env']})

const {COS_SECRET_ID, COS_SECRET_KEY, COS_BUCKET_NAME, COS_BUCKET_REGION, COS_DEPLOY_PATH} = process.env
const cos = new COS({
    SecretId: COS_SECRET_ID,
    SecretKey: COS_SECRET_KEY
})

const assetsDirectory = new URL('../dist/build/mp-weixin/assets/', import.meta.url)
const fileNames = fs.readdirSync(assetsDirectory)
const files = fileNames.map(fileName => ({
    Bucket: COS_BUCKET_NAME,
    Region: COS_BUCKET_REGION,
    Key: path.posix.join(COS_DEPLOY_PATH, 'assets', fileName),
    FilePath: fileURLToPath(new URL(fileName, assetsDirectory))
}))
await cos.uploadFiles({files, onProgress({percent, speed}) {
    process.stdout.write(`\r上传进度：${(percent * 100).toFixed(1)}%; 当前速度：${(speed / 1024 / 1024).toFixed(2)}Mb/s;`)
}})
process.stdout.write('\n')