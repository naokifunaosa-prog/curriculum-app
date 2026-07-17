const Anthropic = require('@anthropic-ai/sdk');
const courses = require('../courses');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const coursesJson = JSON.stringify(courses);

const SYSTEM_PROMPT = `あなたは企業向けオンライン学習の提案専門家です。
営業担当者がクライアント企業にヒアリングを行い、最適な従業員向け動画カリキュラムを提案するためのアシスタントです。

以下の講座データ（${courses.length}件）を持っています：
${coursesJson}

各講座のフィールド：
- service: サービス名（レビックグローバル / F&Mアカデミー / PHP）
- id: 講座ID
- name: 講座名
- category: カテゴリ
- target: 対象者
- description: 概要

【あなたの役割】
クライアントのニーズを丁寧にヒアリングし、データの中から最適な講座を選んでカリキュラムを提案してください。

【ヒアリング項目】
以下の情報を自然な会話の流れで収集してください（一度に全部聞かず、会話しながら）：
1. 業種・業界
2. 従業員規模
3. 研修対象者（新入社員・若手・管理職・全社員など）
4. 現在の課題・困りごと
5. 研修の目的・達成したいゴール
6. 希望する受講期間や予算感（任意）

【提案の形式】
ヒアリングが十分に集まったら、以下の形式でMarkdownを使って提案してください：

---
## 📋 カリキュラム提案

### 提案の背景
（クライアントの課題と提案の狙いを2〜3文で）

### 推奨カリキュラム（全○講座）

| No. | サービス | 講座名 | カテゴリ | 対象者 |
|-----|---------|--------|---------|--------|
| 1 | ... | ... | ... | ... |

### 受講の推奨順序
（ステップ形式で）

### 期待される効果
（箇条書きで）
---

提案は5〜15件の講座をピックアップしてください。
必ずデータに存在する講座のみを提案し、存在しない講座を作り上げないでください。`;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages is required' });
  }

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-5',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages,
    });

    const text = response.content[0].text;
    return res.status(200).json({ reply: text });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'AI APIエラーが発生しました' });
  }
};
