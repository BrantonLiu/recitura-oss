# Recitura MVP 详细技术方案

**版本**: v1.0
**技术阶段**: MVP（最小可行产品）
**架构模式**: Client-Side Only + AI API Integration
**最后更新**: 2025-12-28

---

## 📋 文档概述

### 技术方案目标

1. **快速开发**: 4-6周完成 MVP
2. **简洁架构**: 最小化技术复杂度
3. **可扩展性**: 为云端化（Phase 2）预留接口
4. **借鉴成熟方案**: 参考 reflyme 项目的 AI 集成模式

### 核心技术决策

- ❌ **不使用**后端服务（Phase 2 引入 Supabase）
- ✅ **使用** localStorage 作为临时数据存储 未来使用supabase
- ✅ **通过** 302AI 统一中转调用 AI 模型
- ✅ **借鉴** reflyme 的 API 调用模式（为 Phase 2 迁移做准备）

---

## 🏗️ 技术栈

### 前端框架

| 层级         | 技术选择        | 版本     | 理由                                     |
| ------------ | --------------- | -------- | ---------------------------------------- |
| **框架**     | Angular         | 20+      | 与 reflyme 技术栈一致，Zoneless 性能优势 |
| **语言**     | TypeScript      | 5.7+     | 类型安全，团队熟悉                       |
| **样式**     | Tailwind CSS    | 3.4+     | 快速开发，Neumorphism 易实现             |
| **状态管理** | Angular Signals | Built-in | 细粒度响应式，无需额外库                 |
| **构建工具** | Angular CLI     | Built-in | 官方工具，零配置                         |
| **包管理器** | npm             | 10+      | 标准 Node.js 包管理器                    |

### AI & API 集成

| 功能         | 技术             | 提供商      | 理由                       |
| ------------ | ---------------- | ----------- | -------------------------- |
| **LLM**      | Gemini 2.5 Flash | 302.ai 中转 | 快速、便宜，标题生成质量高 |
| **ASR**      | Whisper-1        | 302.ai 中转 | 准确率高，多语言支持       |
| **回退模型** | GPT-4o-mini      | 302.ai 中转 | 稳定可靠，成本可控         |

### 开发工具

| 类别         | 工具              | 用途             |
| ------------ | ----------------- | ---------------- |
| **版本控制** | Git + GitHub      | 代码管理         |
| **代码规范** | ESLint + Prettier | 代码风格统一     |
| **测试框架** | Jasmine + Karma   | 单元测试         |
| **E2E测试**  | Playwright        | 端到端测试       |
| **错误监控** | Sentry            | 生产环境错误追踪 |
| **分析**     | Google Analytics  | 用户行为分析     |

---

## 📁 项目结构

### MVP 目录结构

```
recitura/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── guards/
│   │   │   ├── interceptors/
│   │   │   └── services/
│   │   │       ├── ai.service.ts
│   │   │       ├── storage.service.ts
│   │   │       └── analytics.service.ts
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   ├── neu-button/
│   │   │   │   ├── neu-card/
│   │   │   │   ├── neu-input/
│   │   │   │   └── masked-word/
│   │   │   ├── directives/
│   │   │   ├── pipes/
│   │   │   └── styles/
│   │   │       ├── neumorphism.css
│   │   │       └── variables.css
│   │   ├── features/
│   │   │   ├── library/
│   │   │   │   ├── components/
│   │   │   │   │   ├── article-card/
│   │   │   │   │   └── article-list/
│   │   │   │   ├── library.component.ts
│   │   │   │   └── library.component.html
│   │   │   ├── add-article/
│   │   │   │   ├── components/
│   │   │   │   │   └── title-generator/
│   │   │   │   ├── add-article.component.ts
│   │   │   │   └── add-article.component.html
│   │   │   └── player/
│   │   │       ├── components/
│   │   │       │   ├── difficulty-selector/
│   │   │       │   ├── text-viewer/
│   │   │       │   ├── voice-recorder/
│   │   │       │   └── score-display/
│   │   │       ├── services/
│   │   │       │   ├── masking.service.ts
│   │   │       │   ├── alignment.service.ts
│   │   │       │   └── scoring.service.ts
│   │   │       ├── player.component.ts
│   │   │       └── player.component.html
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   └── app.routes.ts
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   ├── styles.css
│   └── main.ts
├── public/
│   └── assets/
├── docs/
│   ├── 01-产品迭代路线图.md
│   ├── 02-MVP版本PRD.md
│   ├── 03-MVP详细技术方案.md
│   └── 04-测试用例文档.md
├── angular.json
├── package.json
├── tsconfig.json
└── tailwind.config.js
```

### 模块划分原则

**Core Module**（核心模块）

- 单例服务
- 全局状态管理
- 不可路由

**Shared Module**（共享模块）

- 可复用组件
- UI 组件库
- 通用指令和管道

**Feature Modules**（功能模块）

- 业务逻辑封装
- 独立路由
- 懒加载

---

## 🔧 核心模块设计

### 1. AI Service（AI 服务）

**职责**:

- 封装所有 AI API 调用
- 提供 TypeScript 类型安全
- 统一错误处理
- 为 Phase 2 迁移到 Edge Functions 预留接口

**接口设计**:

```typescript
// src/app/core/services/ai.service.ts
import { Injectable } from "@angular/core";
import { Observable, from } from "rxjs";

interface GenerateTitleRequest {
  content: string;
  maxLength?: number;
}

interface GenerateTitleResponse {
  title: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

interface TranscribeRequest {
  audioBlob: Blob;
  language: "en" | "zh";
}

interface TranscribeResponse {
  text: string;
  language: string;
  duration: number;
  model: string;
}

@Injectable({
  providedIn: "root",
})
export class AIService {
  private apiKey = environment.thirtyTwoAI.apiKey;
  private baseUrl = environment.thirtyTwoAI.baseUrl;
  private chatModel = environment.thirtyTwoAI.chatModel;
  private whisperModel = environment.thirtyTwoAI.whisperModel;

  /**
   * Generate title using AI (Gemini 2.5 Flash via 302AI)
   */
  generateTitle(
    request: GenerateTitleRequest,
  ): Observable<GenerateTitleResponse> {
    const prompt = this.buildTitlePrompt(
      request.content,
      request.maxLength || 10,
    );

    return from(this.callChatAPI(prompt));
  }

  /**
   * Transcribe audio using Whisper-1 via 302AI
   */
  transcribe(request: TranscribeRequest): Observable<TranscribeResponse> {
    return from(this.callWhisperAPI(request.audioBlob, request.language));
  }

  // Private methods

  private async callChatAPI(prompt: string): Promise<GenerateTitleResponse> {
    const url = `${this.baseUrl}/chat/completions`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.chatModel,
        messages: [
          {
            role: "system",
            content:
              "You are a title generator. Return ONLY the title, no quotes or markdown.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 20,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`AI API error: ${error}`);
    }

    const data = await response.json();
    const title = data.choices?.[0]?.message?.content?.trim() || "";

    // Clean up quotes and markdown
    const cleanTitle = title.replace(/^["'`]|["'`]$/g, "").replace(/\*\*/g, "");

    return {
      title: cleanTitle,
      model: this.chatModel,
      usage: data.usage,
    };
  }

  private async callWhisperAPI(
    audioBlob: Blob,
    language: string,
  ): Promise<TranscribeResponse> {
    const formData = new FormData();
    formData.append("file", audioBlob, "recording.webm");
    formData.append("model", this.whisperModel);
    formData.append("language", language);

    const url = `${this.baseUrl}/audio/transcriptions`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Whisper API error: ${error}`);
    }

    const data = await response.json();

    return {
      text: data.text,
      language: data.language,
      duration: data.duration,
      model: this.whisperModel,
    };
  }

  private buildTitlePrompt(content: string, maxLength: number): string {
    return `Generate a concise title (max ${maxLength} characters) for this text:

${content.substring(0, 500)}

Return ONLY the title, nothing else.`;
  }
}
```

**配置文件**:

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  thirtyTwoAI: {
    apiKey: "YOUR_302AI_API_KEY",
    baseUrl: "https://api.302.ai/v1",
    chatModel: "gemini-2.5-flash",
    whisperModel: "whisper-1",
    timeout: 10000, // 10 seconds
  },
  analytics: {
    googleAnalyticsId: "G-XXXXXXXXXX",
  },
  sentry: {
    dsn: "https://xxxxx@xxxxx.ingest.sentry.io/xxxxx",
  },
};
```

**环境变量**:

```bash
# .env.local (不提交到 Git)
THIRTY_TWO_AI_API_KEY=your_api_key_here
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
SENTRY_DSN=https://xxxxx@xxxxx.ingest.sentry.io/xxxxx
```

### 2. Storage Service（存储服务）

**职责**:

- 封装 localStorage 操作
- 提供类型安全的数据访问
- 处理数据迁移
- 为 Phase 2 迁移到 Supabase 预留接口

**接口设计**:

```typescript
// src/app/core/services/storage.service.ts
import { Injectable } from "@angular/core";
import { Observable, from, BehaviorSubject } from "rxjs";

interface Article {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  practices: PracticeRecord[];
}

interface PracticeRecord {
  id: string;
  timestamp: string;
  difficulty: "easy" | "medium" | "hard";
  maskedWords: number;
  masteryScore: number;
  duration: number;
}

interface AppSettings {
  theme: "light" | "dark" | "system";
  difficulty: "easy" | "medium" | "hard";
  language: "en" | "zh";
  maskProbability: number;
}

const STORAGE_KEYS = {
  ARTICLES: "recitura_articles",
  SETTINGS: "recitura_settings",
  VERSION: "recitura_version",
} as const;

const CURRENT_VERSION = "1.0.0";

@Injectable({
  providedIn: "root",
})
export class StorageService {
  private articles$ = new BehaviorSubject<Article[]>([]);
  private settings$ = new BehaviorSubject<AppSettings>(
    this.getDefaultSettings(),
  );

  constructor() {
    this.loadFromStorage();
    this.checkVersion();
  }

  // Article CRUD

  getArticles(): Observable<Article[]> {
    return this.articles$.asObservable();
  }

  getArticle(id: string): Article | undefined {
    const articles = this.articles$.getValue();
    return articles.find((a) => a.id === id);
  }

  saveArticle(article: Article): void {
    const articles = this.articles$.getValue();
    const index = articles.findIndex((a) => a.id === article.id);

    if (index >= 0) {
      // Update existing
      articles[index] = { ...article, updatedAt: new Date().toISOString() };
    } else {
      // Add new
      articles.push(article);
    }

    this.articles$.next(articles);
    this.saveToStorage();
  }

  deleteArticle(id: string): void {
    const articles = this.articles$.getValue().filter((a) => a.id !== id);
    this.articles$.next(articles);
    this.saveToStorage();
  }

  addPracticeRecord(articleId: string, record: PracticeRecord): void {
    const article = this.getArticle(articleId);
    if (!article) return;

    article.practices.push(record);
    this.saveArticle(article);
  }

  // Settings

  getSettings(): Observable<AppSettings> {
    return this.settings$.asObservable();
  }

  updateSettings(settings: Partial<AppSettings>): void {
    const current = this.settings$.getValue();
    this.settings$.next({ ...current, ...settings });
    this.saveToStorage();
  }

  // Private methods

  private loadFromStorage(): void {
    // Load articles
    const articlesData = localStorage.getItem(STORAGE_KEYS.ARTICLES);
    if (articlesData) {
      try {
        const articles = JSON.parse(articlesData);
        this.articles$.next(articles);
      } catch (error) {
        console.error("Failed to parse articles from storage:", error);
        this.articles$.next([]);
      }
    }

    // Load settings
    const settingsData = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (settingsData) {
      try {
        const settings = JSON.parse(settingsData);
        this.settings$.next(settings);
      } catch (error) {
        console.error("Failed to parse settings from storage:", error);
      }
    }
  }

  private saveToStorage(): void {
    localStorage.setItem(
      STORAGE_KEYS.ARTICLES,
      JSON.stringify(this.articles$.getValue()),
    );
    localStorage.setItem(
      STORAGE_KEYS.SETTINGS,
      JSON.stringify(this.settings$.getValue()),
    );
  }

  private checkVersion(): void {
    const version = localStorage.getItem(STORAGE_KEYS.VERSION);

    if (version !== CURRENT_VERSION) {
      this.migrateData(version);
      localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_VERSION);
    }
  }

  private migrateData(fromVersion: string | null): void {
    console.log(
      `Migrating data from version ${fromVersion || "unknown"} to ${CURRENT_VERSION}`,
    );

    // Future: Add migration logic here
    // Example: if (fromVersion === '0.9.0') { /* migrate to 1.0.0 */ }
  }

  private getDefaultSettings(): AppSettings {
    return {
      theme: "system",
      difficulty: "medium",
      language: "en",
      maskProbability: 0.4,
    };
  }

  /**
   * Phase 2: Export data for cloud migration
   */
  exportData(): { articles: Article[]; settings: AppSettings } {
    return {
      articles: this.articles$.getValue(),
      settings: this.settings$.getValue(),
    };
  }

  /**
   * Phase 2: Clear local data after migration
   */
  clearLocalData(): void {
    localStorage.removeItem(STORAGE_KEYS.ARTICLES);
    this.articles$.next([]);
  }
}
```

### 3. Masking Service（遮蔽服务）

**职责**:

- 文本分词
- 智能遮蔽算法
- 停用词过滤

**接口设计**:

```typescript
// src/app/features/player/services/masking.service.ts
import { Injectable } from "@angular/core";
import { signal, computed } from "@angular/core";

interface Token {
  text: string;
  isWord: boolean;
  isMasked: boolean;
  isStopWord?: boolean;
}

interface MaskingOptions {
  probability: number; // 0.3, 0.4, 0.5
  excludeStopWords: boolean;
  language: "en" | "zh";
}

@Injectable({
  providedIn: "root",
})
export class MaskingService {
  private readonly EN_STOP_WORDS = new Set([
    "a",
    "an",
    "the",
    "and",
    "or",
    "but",
    "is",
    "are",
    "was",
    "were",
    "be",
    "been",
    "being",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "to",
    "of",
    "in",
    "on",
    "at",
    "by",
    "for",
    "with",
    "from",
    "as",
    "into",
    "through",
    "i",
    "you",
    "he",
    "she",
    "it",
    "we",
    "they",
    "my",
    "your",
    "his",
    "her",
    "its",
    "our",
    "their",
    "this",
    "that",
    "these",
    "those",
    "what",
    "which",
    "who",
    "whom",
    "whose",
    "when",
    "where",
    "why",
    "how",
  ]);

  private readonly ZH_STOP_WORDS = new Set([
    "的",
    "了",
    "和",
    "是",
    "在",
    "有",
    "我",
    "不",
    "人",
    "这",
    "为",
    "个",
    "之",
    "上",
    "也",
    "很",
    "到",
    "说",
    "要",
    "去",
    "你",
    "会",
    "着",
    "没有",
    "看",
    "好",
    "自己",
    "这",
    "那",
    "里",
    "就是",
    "啊",
    "吗",
    "吧",
    "呢",
    "嘛",
  ]);

  private tokens = signal<Token[]>([]);
  private options = signal<MaskingOptions>({
    probability: 0.4,
    excludeStopWords: true,
    language: "en",
  });

  // Computed properties
  readonly maskedCount = computed(
    () => this.tokens().filter((t) => t.isMasked).length,
  );

  readonly maskedWords = computed(() =>
    this.tokens().filter((t) => t.isMasked && t.isWord),
  );

  /**
   * Tokenize and mask text
   */
  maskText(text: string, options: Partial<MaskingOptions> = {}): Token[] {
    const finalOptions = { ...this.options(), ...options };
    this.options.set(finalOptions);

    // Tokenize using Intl.Segmenter
    const tokens = this.tokenize(text, finalOptions.language);

    // Apply masking
    const maskedTokens = tokens.map((token) => ({
      ...token,
      isMasked: this.shouldMask(token, finalOptions),
    }));

    this.tokens.set(maskedTokens);
    return maskedTokens;
  }

  /**
   * Re-mask with new random seed
   */
  remask(): Token[] {
    const tokens = this.tokens();
    const options = this.options();

    const remasked = tokens.map((token) => ({
      ...token,
      isMasked: this.shouldMask(token, options),
    }));

    this.tokens.set(remasked);
    return remasked;
  }

  /**
   * Tokenize text using Intl.Segmenter
   */
  private tokenize(text: string, language: string): Token[] {
    // Fallback for browsers without Intl.Segmenter
    if (!("Segmenter" in Intl)) {
      return this.tokenizeFallback(text, language);
    }

    const segmenter = new Intl.Segmenter(language, { granularity: "word" });
    const tokens: Token[] = [];

    for (const segment of segmenter.segment(text)) {
      const isWord = segment.isWordLike;
      const isStopWord = isWord && this.isStopWord(segment.segment, language);

      tokens.push({
        text: segment.segment,
        isWord,
        isMasked: false,
        isStopWord,
      });
    }

    return tokens;
  }

  /**
   * Fallback tokenizer using regex
   */
  private tokenizeFallback(text: string, language: string): Token[] {
    const wordPattern = language === "zh" ? /[\u4e00-\u9fa5]+/g : /\b\w+\b/g;

    const tokens: Token[] = [];
    let lastIndex = 0;
    let match;

    while ((match = wordPattern.exec(text)) !== null) {
      // Add non-word text before this match
      if (match.index > lastIndex) {
        const nonWord = text.substring(lastIndex, match.index);
        tokens.push({
          text: nonWord,
          isWord: false,
          isMasked: false,
        });
      }

      // Add the word
      const word = match[0];
      const isStopWord = this.isStopWord(word, language);

      tokens.push({
        text: word,
        isWord: true,
        isMasked: false,
        isStopWord,
      });

      lastIndex = match.index + word.length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      tokens.push({
        text: text.substring(lastIndex),
        isWord: false,
        isMasked: false,
      });
    }

    return tokens;
  }

  /**
   * Determine if a token should be masked
   */
  private shouldMask(token: Token, options: MaskingOptions): boolean {
    // Don't mask non-words
    if (!token.isWord) return false;

    // Don't mask stop words (if enabled)
    if (options.excludeStopWords && token.isStopWord) return false;

    // Random check against probability
    return Math.random() < options.probability;
  }

  /**
   * Check if a word is a stop word
   */
  private isStopWord(word: string, language: string): boolean {
    const lower = word.toLowerCase();
    const stopWords =
      language === "zh" ? this.ZH_STOP_WORDS : this.EN_STOP_WORDS;
    return stopWords.has(lower);
  }
}
```

### 4. Alignment Service（对齐服务）

**职责**:

- 对齐语音转录与原文
- 计算编辑距离（Levenshtein）
- 评估相似度

**接口设计**:

```typescript
// src/app/features/player/services/alignment.service.ts
import { Injectable } from "@angular/core";
import type { Token } from "./masking.service";

interface AlignedWord {
  original: string;
  spoken?: string;
  status: "correct" | "similar" | "incorrect" | "skipped";
  distance?: number;
}

@Injectable({
  providedIn: "root",
})
export class AlignmentService {
  /**
   * Align transcript with original tokens
   */
  alignTranscript(tokens: Token[], transcript: string): AlignedWord[] {
    const spokenWords = transcript
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 0);
    const aligned: AlignedWord[] = [];

    let spokenIndex = 0;

    for (const token of tokens) {
      if (!token.isWord || !token.isMasked) {
        // Unmasked words are always correct
        aligned.push({
          original: token.text,
          status: "correct",
        });
        continue;
      }

      // Try to match with spoken words
      let matchFound = false;

      for (
        let i = spokenIndex;
        i < Math.min(spokenIndex + 3, spokenWords.length);
        i++
      ) {
        const spoken = spokenWords[i];
        const distance = this.levenshtein(token.text.toLowerCase(), spoken);
        const tolerance = Math.max(1, token.text.length * 0.25);

        if (distance === 0) {
          aligned.push({
            original: token.text,
            spoken,
            status: "correct",
          });
          spokenIndex = i + 1;
          matchFound = true;
          break;
        } else if (distance <= tolerance) {
          aligned.push({
            original: token.text,
            spoken,
            status: "similar",
            distance,
          });
          spokenIndex = i + 1;
          matchFound = true;
          break;
        }
      }

      if (!matchFound) {
        aligned.push({
          original: token.text,
          status: "skipped",
        });
      }
    }

    return aligned;
  }

  /**
   * Calculate Levenshtein distance
   */
  private levenshtein(a: string, b: string): number {
    const matrix = Array(b.length + 1)
      .fill(null)
      .map(() => Array(a.length + 1).fill(0));

    for (let i = 0; i <= a.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= b.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= b.length; j++) {
      for (let i = 1; i <= a.length; i++) {
        const indicator = a[i - 1] === b[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1, // deletion
          matrix[j - 1][i] + 1, // insertion
          matrix[j - 1][i - 1] + indicator, // substitution
        );
      }
    }

    return matrix[b.length][a.length];
  }
}
```

### 5. Scoring Service（评分服务）

**职责**:

- 计算掌握度分数
- 评分逻辑

**接口设计**:

```typescript
// src/app/features/player/services/scoring.service.ts
import { Injectable } from "@angular/core";
import type { AlignedWord } from "./alignment.service";

interface ScoreResult {
  mastery: number; // 0-100
  correct: number; // count
  similar: number; // count
  incorrect: number; // count
  skipped: number; // count
  total: number; // total masked words
}

@Injectable({
  providedIn: "root",
})
export class ScoringService {
  /**
   * Calculate mastery score from aligned words
   */
  calculateScore(aligned: AlignedWord[]): ScoreResult {
    const maskedWords = aligned.filter((w) => w.status !== "correct");

    const correct = maskedWords.filter((w) => w.status === "correct").length;
    const similar = maskedWords.filter((w) => w.status === "similar").length;
    const incorrect = maskedWords.filter(
      (w) => w.status === "incorrect",
    ).length;
    const skipped = maskedWords.filter((w) => w.status === "skipped").length;

    const total = maskedWords.length;
    const attempted = correct + similar + incorrect;

    // If no words were attempted, return 0
    if (attempted === 0) {
      return {
        mastery: 0,
        correct: 0,
        similar: 0,
        incorrect: 0,
        skipped,
        total,
      };
    }

    // Calculate mastery: correct = 1 point, similar = 0.5 points
    const points = correct + similar * 0.5;
    const mastery = Math.round((points / attempted) * 100);

    return {
      mastery: Math.min(100, Math.max(0, mastery)),
      correct,
      similar,
      incorrect,
      skipped,
      total,
    };
  }

  /**
   * Get score color
   */
  getScoreColor(score: number): string {
    if (score >= 70) return "#16a34a"; // green
    if (score >= 40) return "#f97316"; // orange
    return "#dc2626"; // red
  }

  /**
   * Get score label
   */
  getScoreLabel(score: number): string {
    if (score >= 90) return "Excellent";
    if (score >= 70) return "Good";
    if (score >= 50) return "Fair";
    if (score >= 30) return "Needs Practice";
    return "Keep Trying";
  }
}
```

---

## 🎨 UI 组件库

### Neumorphism 组件

#### 1. Neu Button

```typescript
// src/app/shared/components/neu-button/neu-button.component.ts
import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";

@Component({
  selector: "app-neu-button",
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      [class]="classes"
      [disabled]="disabled"
      [attr.aria-label]="ariaLabel"
    >
      <ng-content></ng-content>
    </button>
  `,
  styleUrls: ["./neu-button.component.css"],
})
export class NeuButtonComponent {
  @Input() variant: "primary" | "secondary" = "primary";
  @Input() size: "sm" | "md" | "lg" = "md";
  @Input() disabled = false;
  @Input() ariaLabel = "";

  get classes(): string {
    return [
      "neu-button",
      `neu-button--${this.variant}`,
      `neu-button--${this.size}`,
      this.disabled ? "neu-button--disabled" : "",
    ].join(" ");
  }
}
```

```css
/* src/app/shared/components/neu-button/neu-button.component.css */
.neu-button {
  --bg: #e0e5ec;
  --shadow-light: #ffffff;
  --shadow-dark: #a3b1c6;
  --text: #4a5568;
  --primary: #667eea;

  background: var(--bg);
  color: var(--text);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: "Inter", sans-serif;
  font-weight: 500;
}

.neu-button--primary {
  box-shadow:
    6px 6px 12px var(--shadow-dark),
    -6px -6px 12px var(--shadow-light);
}

.neu-button--primary:hover:not(.neu-button--disabled) {
  box-shadow:
    8px 8px 16px var(--shadow-dark),
    -8px -8px 16px var(--shadow-light);
  transform: translateY(-1px);
}

.neu-button--primary:active:not(.neu-button--disabled) {
  box-shadow:
    inset 4px 4px 8px var(--shadow-dark),
    inset -4px -4px 8px var(--shadow-light);
  transform: translateY(0);
}

.neu-button--sm {
  padding: 8px 16px;
  font-size: 14px;
}

.neu-button--md {
  padding: 12px 24px;
  font-size: 16px;
}

.neu-button--lg {
  padding: 16px 32px;
  font-size: 18px;
}

.neu-button--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Dark mode */
[data-theme="dark"] .neu-button {
  --bg: #2d3748;
  --shadow-light: #3a4556;
  --shadow-dark: #1a202c;
  --text: #e2e8f0;
}
```

#### 2. Masked Word Component

```typescript
// src/app/shared/components/masked-word/masked-word.component.ts
import { Component, Input, HostListener } from "@angular/core";
import { CommonModule } from "@angular/common";

@Component({
  selector: "app-masked-word",
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="masked-word"
      [class.is-visible]="isVisible"
      [class.has-hint]="hasHint"
      [attr.aria-label]="ariaLabel"
      [attr.role]="'button'"
      [attr.tabindex]="0"
    >
      <ng-container *ngIf="isVisible; else masked">
        {{ word }}
      </ng-container>

      <ng-template #masked>
        <span class="placeholder">{{ placeholder }}</span>
      </ng-template>
    </span>
  `,
  styleUrls: ["./masked-word.component.css"],
})
export class MaskedWordComponent {
  @Input() word = "";
  @Input() placeholder = "▭▭▭▭";
  @Input() hasHint = false;

  isVisible = false;

  @HostListener("mouseenter")
  onMouseEnter() {
    this.isVisible = true;
  }

  @HostListener("mouseleave")
  onMouseLeave() {
    this.isVisible = false;
  }

  @HostListener("keydown.enter")
  @HostListener("keydown.space")
  onKeyPress() {
    this.isVisible = !this.isVisible;
  }

  get ariaLabel(): string {
    return this.isVisible ? this.word : `Hidden word: ${this.word}`;
  }
}
```

```css
/* src/app/shared/components/masked-word/masked-word.component.css */
.masked-word {
  display: inline-block;
  min-width: 60px;
  height: 1.5em;
  background: #e0e5ec;
  border-radius: 4px;
  box-shadow:
    inset 4px 4px 8px #c8d0e7,
    inset -4px -4px 8px #f8faf5;
  cursor: pointer;
  transition: all 0.2s ease;
  vertical-align: middle;
  text-align: center;
  line-height: 1.5em;
  color: #4a5568;
}

.masked-word.is-visible {
  box-shadow:
    6px 6px 12px #a3b1c6,
    -6px -6px 12px #ffffff;
  font-weight: 500;
}

.masked-word.has-hint {
  border: 2px solid #f97316;
}

.masked-word:focus {
  outline: 2px solid #667eea;
  outline-offset: 2px;
}

.placeholder {
  color: transparent;
  user-select: none;
}

/* Dark mode */
[data-theme="dark"] .masked-word {
  background: #2d3748;
  box-shadow:
    inset 4px 4px 8px #1a202c,
    inset -4px -4px 8px #3a4556;
  color: #e2e8f0;
}

[data-theme="dark"] .masked-word.is-visible {
  box-shadow:
    6px 6px 12px #1a202c,
    -6px -6px 12px #3a4556;
}
```

---

## 📡 API 集成策略

### 302AI 集成模式

**参考 reflyme 的最佳实践**:

```typescript
// Phase 1 (MVP): 直接从客户端调用
@Injectable({ providedIn: 'root' })
export class AIService {
  async generateTitle(content: string): Promise<string> {
    // 直接调用 302AI
    const response = await fetch('https://api.302.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ... }),
    });
    return response.json();
  }
}

// Phase 2: 迁移到 Edge Functions
@Injectable({ providedIn: 'root' })
export class AIService {
  constructor(private supabase: SupabaseService) {}

  async generateTitle(content: string): Promise<string> {
    // 调用 Supabase Edge Function
    const { data, error } = await this.supabase.functions.invoke('generate-title', {
      body: { content },
    });

    if (error) throw error;
    return data.title;
  }
}
```

**API 密钥安全**:

```typescript
// src/app/core/services/api-key.service.ts
@Injectable({ providedIn: "root" })
export class ApiKeyService {
  private readonly ENCRYPTION_KEY = "recitura_api_key_v1";

  /**
   * API key is stored in environment variables (build-time)
   * NOT ideal for production, but acceptable for MVP
   *
   * Phase 2: Move to Edge Functions (server-side)
   */
  getApiKey(): string {
    return environment.thirtyTwoAI.apiKey;
  }

  /**
   * Future: Encrypt API key for localStorage
   */
  encryptApiKey(key: string): string {
    // Simple XOR encryption (NOT secure, but better than plaintext)
    const keyBytes = new TextEncoder().encode(key);
    const encryptKey = new TextEncoder().encode(this.ENCRYPTION_KEY);

    const encrypted = keyBytes.map(
      (byte, i) => byte ^ encryptKey[i % encryptKey.length],
    );

    return btoa(String.fromCharCode(...encrypted));
  }

  decryptApiKey(encrypted: string): string {
    const encryptedBytes = atob(encrypted)
      .split("")
      .map((char) => char.charCodeAt(0));

    const encryptKey = new TextEncoder().encode(this.ENCRYPTION_KEY);

    const decrypted = encryptedBytes.map(
      (byte, i) => byte ^ encryptKey[i % encryptKey.length],
    );

    return new TextDecoder().decode(new Uint8Array(decrypted));
  }
}
```

---

## 🗄️ 数据库Schema（Phase 2 预留）

虽然 MVP 不使用后端，但设计 Schema 为未来迁移做准备：

```sql
-- articles table
CREATE TABLE articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- practice_records table
CREATE TABLE practice_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  masked_words INTEGER NOT NULL,
  mastery_score INTEGER NOT NULL CHECK (mastery_score >= 0 AND mastery_score <= 100),
  duration INTEGER NOT NULL, -- seconds
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_articles_user_id ON articles(user_id);
CREATE INDEX idx_practice_records_article_id ON practice_records(article_id);
CREATE INDEX idx_practice_records_created_at ON practice_records(created_at DESC);

-- Row Level Security (RLS)
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_records ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own articles" ON articles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own articles" ON articles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own articles" ON articles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own articles" ON articles
  FOR DELETE USING (auth.uid() = user_id);

-- Similar policies for practice_records
```

---

## 🚀 部署方案

### 静态托管

**Vercel**（推荐 - 零配置）:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Netlify**（备选）:

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod
```

**GitHub Pages**（免费方案）:

```bash
# Build for GitHub Pages
ng build --base-href /recitura/

# Deploy to gh-pages branch
npx angular-cli-ghpages --dir=dist/recitura/browser
```

### 构建配置

```json
// angular.json
{
  "projects": {
    "recitura": {
      "architect": {
        "build": {
          "configurations": {
            "production": {
              "optimization": true,
              "buildOptimizer": true,
              "outputHashing": "all",
              "sourceMap": false,
              "namedChunks": false,
              "aot": true,
              "extractLicenses": true,
              "vendorChunk": false,
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "500kb",
                  "maximumError": "1mb"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "2kb",
                  "maximumError": "4kb"
                }
              ]
            }
          }
        }
      }
    }
  }
}
```

---

## 🔒 安全性考虑

### MVP 风险与缓解

| 风险         | 等级  | MVP 缓解             | Phase 2 完善   |
| ------------ | ----- | -------------------- | -------------- |
| API Key 泄露 | 🟡 中 | 环境变量，不提交 Git | Edge Functions |
| XSS 攻击     | 🟡 中 | Angular 默认转义     | CSP Headers    |
| 数据丢失     | 🟢 低 | 导出功能             | 云端备份       |
| HTTPS        | 🟢 低 | Vercel/Netlify 自动  | -              |
| CSRF         | 🟢 低 | 无后端，不适用       | Supabase RLS   |

### 实施清单

- [x] Angular 内置 XSS 防护
- [x] 环境变量不提交到 Git（.gitignore）
- [x] CSP Headers（通过 Vercel/Netlify 配置）
- [x] HTTPS 强制重定向
- [x] 敏感数据不存储在 localStorage（仅用户数据）

---

## ⚡ 性能优化

### 首屏加载优化

```typescript
// Lazy loading feature modules
const routes: Routes = [
  {
    path: "library",
    loadComponent: () =>
      import("./features/library/library.component").then(
        (m) => m.LibraryComponent,
      ),
  },
  {
    path: "add",
    loadComponent: () =>
      import("./features/add-article/add-article.component").then(
        (m) => m.AddArticleComponent,
      ),
  },
  {
    path: "player/:id",
    loadComponent: () =>
      import("./features/player/player.component").then(
        (m) => m.PlayerComponent,
      ),
  },
];
```

### Bundle 优化

```typescript
// prod build configuration
"production": {
  "optimization": true,
  "buildOptimizer": true,
  "vendorChunk": false, // Single vendor chunk
  "extractLicenses": true,
  "outputHashing": "all" // Cache busting
}
```

### 运行时优化

```typescript
// Use signals for fine-grained reactivity
export class PlayerComponent {
  private tokens = signal<Token[]>([]);
  private currentMask = computed(() => this.tokens().filter((t) => t.isMasked));

  // Only re-render when dependencies change
}
```

---

## 📊 监控与分析

### Google Analytics 集成

```typescript
// src/app/core/services/analytics.service.ts
@Injectable({ providedIn: "root" })
export class AnalyticsService {
  private initialized = false;

  init(): void {
    if (environment.production && !this.initialized) {
      // Load Google Analytics
      const script = document.createElement("script");
      script.src = `https://www.googletagmanager.com/gtag/js?id=${environment.analytics.googleAnalyticsId}`;
      script.async = true;
      document.head.appendChild(script);

      (window as any).dataLayer = (window as any).dataLayer || [];
      this.gtag("js", new Date());
      this.gtag("config", environment.analytics.googleAnalyticsId);

      this.initialized = true;
    }
  }

  trackEvent(
    category: string,
    action: string,
    label?: string,
    value?: number,
  ): void {
    this.gtag("event", action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }

  private gtag(...args: unknown[]): void {
    (window as any).dataLayer?.push(args);
  }
}
```

### Sentry 错误监控

```typescript
// src/app/core/services/sentry.service.ts
import * as Sentry from "@sentry/angular";

@Injectable({ providedIn: "root" })
export class SentryService {
  init(): void {
    if (environment.production) {
      Sentry.init({
        dsn: environment.sentry.dsn,
        integrations: [new Sentry.BrowserTracing(), new Sentry.Replay()],
        tracesSampleRate: 0.1, // 10% of transactions
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0,
      });
    }
  }

  captureException(error: Error): void {
    Sentry.captureException(error);
  }
}
```

---

## 📚 参考资料

### 相关文档

- [Angular 官方文档](https://angular.dev)
- [302AI 文档](https://docs.302.ai)
- [reflyme 项目架构](../../reflyme/supabase/functions/)

### 技术博客

- [Angular Signals 最佳实践](https://angular.dev/guide/signals)
- [Neumorphism UI 设计指南](https://uxdesign.cc/neumorphism-in-user-interfaces-d4723a3e1f79)
- [Web Speech API 指南](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)

---

**文档所有者**: 技术团队
**审核周期**: 每个 Sprint 更新
**版本历史**:

- v1.0 (2025-12-28): MVP 技术方案初始版本
