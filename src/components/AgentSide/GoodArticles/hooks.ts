import {ref, reactive} from "vue";
import {fetchArticles} from "@/services/agent";
import {ArticleType} from "@/types/agent/http";

export function useGoodArticlesForLatestArticles() {
    const currentPage = ref(1)
    const latestArticles = reactive<Awaited<ReturnType<typeof fetchArticles>>>({
        articles: [],
        totalCount: 0,
        isEmpty: false,
        firstLoad: true
    })
    const updateArticles = async () => {
        if(!latestArticles.firstLoad) return
        Object.assign(latestArticles, await fetchArticles({articleType:ArticleType.LatestArticles, currentPage: 1, pageSize: 10}))
    }
    const loadMoreArticles = async () => {
        if(latestArticles.articles.length >= latestArticles.totalCount) return
        const {articles} = await fetchArticles({articleType:ArticleType.LatestArticles, currentPage: currentPage.value + 1, pageSize: 10})
        currentPage.value += 1
        Object.assign(latestArticles, {articles: [...latestArticles.articles, ...articles]})
    }

    return {articlesInfo: latestArticles, updateArticles, loadMoreArticles}
}

export function useGoodArticlesForRecommendArticles() {
    const currentPage = ref(1)
    const latestArticles = reactive<Awaited<ReturnType<typeof fetchArticles>>>({
        articles: [],
        totalCount: 0,
        isEmpty: false,
        firstLoad: true
    })
    const updateArticles = async () => {
        if(!latestArticles.firstLoad) return
        Object.assign(latestArticles, await fetchArticles({articleType:ArticleType.RecommendArticles, currentPage: 1, pageSize: 10}))
    }
    const loadMoreArticles = async () => {
        if(latestArticles.articles.length >= latestArticles.totalCount) return
        const {articles} = await fetchArticles({articleType:ArticleType.RecommendArticles, currentPage: currentPage.value + 1, pageSize: 10})
        currentPage.value += 1
        Object.assign(latestArticles, {articles: [...latestArticles.articles, ...articles]})
    }

    return {articlesInfo: latestArticles, updateArticles, loadMoreArticles}
}