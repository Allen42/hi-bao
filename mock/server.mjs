import {readFile, access} from 'node:fs/promises'
import express from 'express'
import cors from 'cors'
import Mock from 'mockjs'

const app = express()

app.use(cors())
app.use(wrapperWithErrorCatchForEndpoint(async (req, res) => {
    const chunk = await readFile(await matchFileByPath(req.path))
    const body = Mock.mock(JSON.parse(String(chunk)))
    res.send(body)
}))
app.listen(3000, () => {
    console.log('server listening at port 3000')
})

async function matchFileByPath(path) {
    const paths = generatePatterns(path).map(path => new URL(`.${path}.json`, import.meta.url))
    for (const path of paths) {
        try {
            await access(path)
            return path
        } catch {}
    }
    throw new Error('Not found path')
}

function generatePatterns(path) {
    const parts = path.split('/')
    const results = []
    const stack = [[0, []]]

    while (stack.length > 0) {
        const [index, currentPattern] = stack.pop();
        if (index === parts.length) {
            results.push(currentPattern.join('/'));
            continue;
        }
        stack.push([index + 1, currentPattern.concat(parts[index])]);
        stack.push([index + 1, currentPattern.concat('_')]);
    }

    return results.reverse();
}

function wrapperWithErrorCatchForEndpoint(fn) {
    return async function (req, res, next) {
        try {
            return await fn.call(this, req, res, next)
        } catch (error) {
            next(error)
        }
    }
}