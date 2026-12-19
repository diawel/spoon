'use server'

import OpenAI from 'openai'

// Workers AI の OpenAI 互換エンドポイントを使う（モデル廃止時は model を差し替える）
const openai = new OpenAI({
  apiKey: process.env.CLOUDFLARE_API_TOKEN ?? '',
  baseURL: `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/v1`,
})

export const getFlavorName = async (
  color1: string,
  color2: string,
  color3: string
) => {
  const colorList = [color1, color2, color3]
  if (colorList.some((color) => !color.match(/^#[0-9a-f]{6}$/i))) return ''
  const completions = await openai.chat.completions.create({
    messages: [
      {
        role: 'system',
        content: `You will receive 3 colorcodes and combine and imagine those colors to create one "Sweet Flavor". First, imagine what each color code corresponds to and create flavor. Be as creative as possible with your answers, using words that are not normally thought of as food. Do not use words that directly describe colors. Do not use any regular text. Please answer in one line with only one flavor. 日本語で、フレーバー名のみを1つだけ答えてください。フレーバー名は10文字前後までの短くて覚えやすいもので、カタカナ語を組み合わせたもの、または「〜の〜」の形にしてください。例：ハートビート、夜空の輝き、サマーグロウ、月桃ミント、秘密の宝石、青草の香り、夏の森、ミントサマーシャーベット、さくらんぼの夢、ベリーココア、星屑のメロディ。例と同じものは避けてください。読み・英訳・ローマ字はつけないでください。重要なのは日本語のフレーバー名のみです。フレーバー名のみを1つ答えてください。`,
      },
      {
        role: 'user',
        content: colorList.join(', '),
      },
    ],
    model: '@cf/mistralai/mistral-small-3.1-24b-instruct',
    top_p: 0.5,
    temperature: 1,
    max_tokens: 40,
  })

  return completions.choices[0].message.content ?? ''
}
