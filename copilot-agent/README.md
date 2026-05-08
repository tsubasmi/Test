# 社内ヘルプデスクボット (Copilot Studio Agent)

[Microsoft Copilot Studio](https://copilotstudio.microsoft.com/) 用の YAML 定義です。
[skills-for-copilot-studio](https://github.com/microsoft/skills-for-copilot-studio) プラグインで作成しました。

## ファイル構成

```
copilot-agent/
├── agent.mcs.yml                  # エージェント本体 (instructions, モデル, 会話スターター)
├── topics/                        # 会話トピック
│   ├── Greeting.topic.mcs.yml         # 会話開始時の挨拶
│   ├── PasswordReset.topic.mcs.yml    # パスワードリセット案内
│   ├── VPNTrouble.topic.mcs.yml       # VPN接続トラブルシューティング
│   ├── SoftwareRequest.topic.mcs.yml  # ソフトウェア申請フォーム
│   ├── Escalate.topic.mcs.yml         # オペレーター転送
│   ├── Fallback.topic.mcs.yml         # 不明な発話 → ナレッジ検索 → エスカレーション
│   └── OnError.topic.mcs.yml          # エラーハンドリング
└── knowledge/
    └── CompanyDocs.knowledge.mcs.yml  # 社内ポータルFAQ (PublicSiteSearchSource)
```

## デプロイ手順

このYAMLは**まだ公開・検証されていません**。Copilot Studio に push する前に必ず以下を実施してください:

1. **VS Code に Copilot Studio Extension をインストール**
   `ms-copilotstudio.vscode-copilotstudio`

2. **接続情報を作成**
   Copilot Studio で空のエージェントを作成し、`/clone-agent` でローカルに clone して `.mcs/conn.json` を取得する

3. **このディレクトリの内容を clone 先に統合**
   - `agent.mcs.yml` を上書き
   - `topics/` 配下を上書き
   - `knowledge/` 配下を追加

4. **検証**
   `/validate` スキルで YAML / Power Fx / クロスファイル参照を確認

5. **push & publish**
   `/manage-agent push` → Copilot Studio UI で「Publish」

## カスタマイズ箇所

実環境で動かす前に置き換えるべき値:

| ファイル | 項目 | 現状 | 置き換え先 |
|---|---|---|---|
| `knowledge/CompanyDocs.knowledge.mcs.yml` | `site` | `https://example.co.jp/portal/faq` | 社内ポータルFAQのURL |
| `topics/PasswordReset.topic.mcs.yml` | リセットURL | `passwordreset.microsoftonline.com` | 社内ID基盤に応じて |
| `topics/Escalate.topic.mcs.yml` | チケットURL | `https://example.co.jp/helpdesk/ticket` | 実際のチケットフォームURL |
| `agent.mcs.yml` | ドメイン | `example.co.jp` | 自社ドメイン |

## 既知の制約

- `dialog: helpdesk.topic.Xxx` のスキーマプレフィックスは仮置きです。Copilot Studio が agent.mcs.yml の `componentName` から自動生成するため、clone 時に実値で書き換わります。
- `site` URLの depth は 2 までしか走査されないため、深い階層の FAQ は別の knowledge ソースに分割してください。
