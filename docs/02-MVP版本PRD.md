# Recitura MVP 版本产品需求文档 (PRD)

**版本**: v1.0
**产品阶段**: MVP（最小可行产品）
**目标市场**: 国外（英语国家）
**预计周期**: 4-6周
**最后更新**: 2025-12-28

---

## 📋 文档概述

### 产品愿景
> 将任何文本转化为互动式记忆训练，让学习更高效、更持久

### MVP 目标
1. **验证核心价值假设**: 通过主动回忆和间隔重复提升记忆效果
2. **获取种子用户**: 100-500 名早期用户
3. **完成产品-市场匹配度验证**: 收集用户反馈，迭代产品方向

### 非目标（明确排除的功能）
- ❌ 用户账号系统（Phase 2）
- ❌ 云端数据同步（Phase 2）
- ❌ 社交功能（Phase 3）
- ❌ 付费订阅（Phase 4）
- ❌ 移动端原生应用（Phase 4）

---

## 👥 目标用户画像

### 主要用户组：学生（40%）
**画像**: Alex, 22岁, 美国大学生

**痛点**:
- 需要背诵大量课文、诗歌、演讲
- 传统重复阅读效率低
- 缺乏科学的复习计划

**使用场景**:
- 文学课背诵莎士比亚作品
- 历史课记忆演讲稿
- 外语课记忆词汇

**期望结果**:
- 减少记忆时间 50%
- 长期保持记忆

### 次要用户组：演讲者/演员（30%）
**画像**: Sarah, 28岁, 演讲教练

**痛点**:
- 需要逐字背诵演讲稿
- 台词记忆不准确
- 缺乏练习反馈

**使用场景**:
- TED 演讲准备
- 剧本台词记忆
- 产品发布会演讲

**期望结果**:
- 精确到每个词
- 实时准确性反馈

### 第三用户组：终身学习者（30%）
**画像**: Michael, 35岁, 自我提升爱好者

**痛点**:
- 想记住名言金句
- 学习编程概念
- 缺乏系统化工具

**使用场景**:
- 通勤时间记忆名言
- 记忆编程代码片段
- 学习思维模型

**期望结果**:
- 随时随地练习
- 可视化进步

---

## 🎯 核心功能需求

### F1: 文本管理（P0 - 必须有）

#### F1.1 添加文本
**用户故事**:
> 作为一名学生，我想添加需要记忆的文本，以便开始练习

**功能描述**:
- 支持手动输入标题和内容
- 标题：最多 100 字符，可选填
- 内容：最多 10,000 字符，必填
- 实时字数统计
- 支持粘贴富文本（自动转换为纯文本）

**UI/UX 设计**:
```
┌─────────────────────────────────────┐
│  Add New Text                        │
├─────────────────────────────────────┤
│                                      │
│  Title (Optional)                    │
│  ┌────────────────────────────────┐  │
│  │ My Shakespeare Sonnet           │  │
│  └────────────────────────────────┘  │
│                                      │
│  Content *                           │
│  ┌────────────────────────────────┐  │
│  │ Shall I compare thee to a      │  │
│  │ summer's day?                  │  │
│  │ Thou art more lovely and...    │  │
│  │                                │  │
│  └────────────────────────────────┘  │
│  Characters: 147/10000               │
│                                      │
│  [✨ Generate Title with AI]         │
│                                      │
│  [Cancel]           [Save to Library]│
└─────────────────────────────────────┘
```

**验证规则**:
- 内容不能为空
- 内容至少 10 个字符
- 标题最多 100 字符

#### F1.2 AI 生成标题
**用户故事**:
> 作为一名用户，我希望 AI 能自动生成简洁的标题，以便快速识别文本

**功能描述**:
- 点击"✨ Generate Title with AI"按钮
- 调用 302AI API（Gemini 2.5 Flash）
- 分析内容并生成 10 字符以内的标题
- 生成过程中显示加载状态（旋转图标）
- 支持重新生成
- 生成失败时显示友好错误提示

**Prompt 设计**:
```
You are a title generator. Analyze the given text and generate a concise title.

Requirements:
1. Maximum 10 characters (including spaces)
2. Capture the main theme or subject
3. Use simple, clear language
4. Return ONLY the title, no quotes or markdown

Text: {content}

Title:
```

**API 集成**:
- Endpoint: `https://api.302.ai/v1/chat/completions`
- Model: `gemini-2.5-flash`
- Temperature: 0.3
- Max_tokens: 20
- Timeout: 10 秒

**错误处理**:
- 超时：显示"AI is thinking... please wait"
- API 失败：显示"Sorry, AI is unavailable. Please enter a title manually."
- 网络错误：显示"Network error. Please check your connection."

**成功标准**:
- 90% 的生成请求在 5 秒内完成
- 生成的标题 80% 被用户接受（不修改）

#### F1.3 查看文章列表
**用户故事**:
> 作为一名用户，我想查看所有保存的文本，以便选择练习的内容

**功能描述**:
- 显示所有保存的文章卡片
- 每个卡片显示：
  - 标题（如果为空，显示内容的第一个句子）
  - 内容预览（最多 100 字符，超出显示...）
  - 创建时间（显示相对时间，如"2 hours ago"）
  - 最后掌握度分数（如果练习过）
  - 颜色编码分数（绿色 ≥70%，黄色 ≥40%，红色 <40%）
- 卡片点击进入练习模式
- 悬停在时间上显示完整日期时间
- 空状态提示

**UI/UX 设计**:
```
┌─────────────────────────────────────┐
│  My Library (5 texts)               │
├─────────────────────────────────────┤
│                                      │
│  ┌───────────────────────────────┐  │
│  │ 📜 Hamlet's Soliloquy         │  │
│  │ To be, or not to be, that is  │  │
│  │ the question...               │  │
│  │                                │  │
│  │ 🕒 2 hours ago      Mastery: 85% │
│  │                       [🟢]      │  │
│  │                       [🗑️]      │  │
│  └───────────────────────────────┘  │
│                                      │
│  ┌───────────────────────────────┐  │
│  │ 📜 I Have a Dream            │  │
│  │ I am happy to join with you  │  │
│  │ today...                      │  │
│  │                                │  │
│  │ 🕒 Yesterday        Mastery: 45% │
│  │                       [🟡]      │  │
│  │                       [🗑️]      │  │
│  └───────────────────────────────┘  │
│                                      │
│  [+ Add New Text]                    │
└─────────────────────────────────────┘
```

**排序规则**:
- 默认：最新创建在前
- 未来支持：按掌握度、按练习次数、按字母顺序

#### F1.4 删除文章
**用户故事**:
> 作为一名用户，我想删除不需要的文本，以便保持库整洁

**功能描述**:
- 每个文章卡片有删除按钮（垃圾桶图标）
- 点击后显示确认对话框
- 删除成功后显示 Toast 提示
- 删除后从列表中移除

**确认对话框设计**:
```
┌─────────────────────────────────────┐
│  Delete Article?                     │
├─────────────────────────────────────┤
│  Are you sure you want to delete     │
│  "Hamlet's Soliloquy"?               │
│                                      │
│  This action cannot be undone.       │
│                                      │
│  [Cancel]  [Delete]                  │
└─────────────────────────────────────┘
```

**删除确认机制**:
- 第一阶段：直接删除（无二次确认）
- 第二阶段（如果用户误删频繁）：添加撤销功能（Undo）

#### F1.5 内容导入工具
**用户故事**:
> 作为一名用户，我想直接导入已有的文档或网页内容，而不必手动复制粘贴

**功能描述**:
1. **文件导入**:
   - 支持格式：.txt, .md, .docx, .pdf (仅限文本型，非扫描图)
   - 拖拽或点击上传
   - 自动解析文件内容为纯文本
   - 自动使用文件名作为标题
   - 限制：最大 5MB
   - 错误处理：无法解析的文件提示"不支持的文件格式，请尝试复制文本"

2. **URL 导入 (网页剪藏)**:
   - 输入目标网页 URL
   - 自动抓取网页主要内容（类似阅读模式）
   - 自动获取网页标题
   - 过滤广告、导航栏、侧边栏
   - 技术实现：基于开源 Readability 算法或类似轻量级爬虫
   - 错误处理：抓取失败提示"无法读取该网页，请手动复制"

**UI 设计**:
```
┌─────────────────────────────────────┐
│  Import Content                      │
│                                     │
│  [ 📄 Upload File ]  [ 🔗 From URL ] │
│                                     │
│  ┌───────────────────────────────┐  │
│  │                               │  │
│  │   Drag & Drop file here       │  │
│  │   PDF, DOCX, TXT, MD          │  │
│  │                               │  │
│  └───────────────────────────────┘  │
│                                     │
│  OR enter URL:                      │
│  ┌───────────────────────────────┐  │
│  │ https://example.com/article   │  │
│  └───────────────────────────────┘  │
│      [Import]                       │
│                                     │
└─────────────────────────────────────┘
```

---

### F2: 练习模式（P0 - 必须有）

#### F2.1 智能遮蔽算法
**用户故事**:
> 作为一名用户，我希望看到部分单词被遮蔽的文本，以便测试我的记忆

**功能描述**:
- 根据遮蔽概率（默认 40%）随机遮蔽单词
- 排除停用词（the, a, an, is, are, was, were, of, to, in, etc.）
- 只遮蔽有意义的单词和数字
- 单字符单词可以被遮蔽
- 点击"Recite"后保持当前遮蔽状态不变
- 支持"Remask"按钮重新随机遮蔽

**停用词列表（英文）**:
```javascript
const EN_STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but',
  'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did',
  'to', 'of', 'in', 'on', 'at', 'by', 'for',
  'with', 'from', 'as', 'into', 'through',
  'i', 'you', 'he', 'she', 'it', 'we', 'they',
  'my', 'your', 'his', 'her', 'its', 'our', 'their',
  'this', 'that', 'these', 'those',
  'what', 'which', 'who', 'whom', 'whose',
  'when', 'where', 'why', 'how'
]);
```

**遮蔽算法伪代码**:
```typescript
function shouldMaskWord(word: string): boolean {
  // 1. Check if it's a stop word
  if (EN_STOP_WORDS.has(word.toLowerCase())) {
    return false;
  }

  // 2. Random check against mask probability
  return Math.random() < MASK_PROBABILITY; // 0.4
}

function tokenize(text: string): Token[] {
  const segmenter = new Intl.Segmenter('en', { granularity: 'word' });
  const tokens = [];

  for (const segment of segmenter.segment(text)) {
    const isWord = segment.isWordLike;
    const shouldMask = isWord && shouldMaskWord(segment.segment);

    tokens.push({
      text: segment.segment,
      isMasked: shouldMask,
      isWord: isWord
    });
  }

  return tokens;
}
```

**可配置项**:
- 遮蔽概率（难度）：Easy 30%, Medium 40%, Hard 50%
- 遮蔽类型：仅遮蔽长单词、遮蔽所有单词、遮蔽动词/名词

**未来优化（Phase 3）**:
- TF-IDF 智能遮蔽（遮蔽关键词）
- 用户词汇掌握度模型（遮蔽薄弱词汇）

#### F2.2 悬停查看（Peek）
**用户故事**:
> 作为一名用户，我想悬停在被遮蔽的单词上查看原词，以便回忆

**功能描述**:
- 默认状态：遮蔽单词显示为凹陷的空白占位符
- 交互逻辑：
  - **桌面端**：鼠标悬停（Hover）显示原词，移开后恢复遮蔽
  - **移动端**：点击（Tap）显示原词，再次点击或点击其他区域恢复遮蔽
- 状态记录：标记为"已查看"（统计查看次数，用于评估单词掌握度）

**UI 设计**:
```css
/* 遮蔽状态 */
.masked-word {
  display: inline-block;
  min-width: 60px;
  height: 1.5em;
  background: #E0E5EC;
  border-radius: 4px;
  box-shadow:
    inset 4px 4px 8px #c8d0e7,
    inset -4px -4px 8px #f8faf5;
  cursor: pointer;
  transition: all 0.2s ease;
}

/* 悬停状态 */
.masked-word:hover {
  box-shadow:
    4px 4px 8px #c8d0e7,
    -4px -4px 8px #f8faf5;
  color: #4A5568;
}
```

**可访问性**:
- 键盘导航：Tab 键聚焦遮蔽单词
- Enter/Space 键切换显示/隐藏
- 屏幕阅读器支持：`aria-label` 包含原词

**数据追踪**:
- 记录用户悬停的单词
- 统计"查看率"（查看次数 / 总遮蔽词数）
- 未来可用作难度调整参考

#### F2.3 语音识别（Recite）
**用户故事**:
> 作为一名用户，我想通过语音背诵文本，并获得实时反馈

**功能描述**:
- 点击"Recite"按钮开始语音识别
- 实时显示用户说的话
- 自动对齐语音文本与原文
- 逐词标记正确/相似/错误
- 点击"Stop"结束并显示最终分数

**技术方案**:
1. **主要方案**: 302AI Whisper-1 API
   - 上传音频文件
   - 返回完整转录文本
   - 处理时间：1-3秒

2. **降级方案**: Web Speech API（仅 Chrome）
   - 实时流式识别
   - 标注为"实验性功能"
   - 仅在美国 IP 下启用

**用户流程**:
```
1. User clicks "Recite"
   ↓
2. App requests microphone permission
   ↓
3. User starts speaking
   ↓
4. App displays live transcript:
   "To be or not to be that is the..."
   ↓
5. App aligns transcript with original text
   ↓
6. App shows visual feedback for each word:
   - ✅ Correct (green)
   - ⚠️ Similar (yellow)
   - ❌ Incorrect (red)
   ↓
7. User clicks "Stop"
   ↓
8. App calculates and displays mastery score
```

**对齐算法（Alignment）**:
```typescript
interface AlignedWord {
  original: string;      // 原词
  spoken?: string;       // 用户说的词
  status: 'correct' | 'similar' | 'incorrect' | 'skipped';
  distance?: number;     // Levenshtein distance
}

function alignTranscript(
  originalTokens: Token[],
  spokenTranscript: string
): AlignedWord[] {
  const spokenWords = spokenTranscript.toLowerCase().split(/\s+/);
  const aligned: AlignedWord[] = [];

  let spokenIndex = 0;

  for (const token of originalTokens) {
    if (!token.isWord || !token.isMasked) {
      // Unmasked words are anchors
      aligned.push({
        original: token.text,
        status: 'correct'
      });
      continue;
    }

    // Try to match with next spoken word
    if (spokenIndex < spokenWords.length) {
      const spoken = spokenWords[spokenIndex];
      const distance = levenshtein(token.text, spoken);

      if (distance === 0) {
        aligned.push({
          original: token.text,
          spoken: spoken,
          status: 'correct'
        });
        spokenIndex++;
      } else if (distance <= Math.max(1, token.text.length * 0.25)) {
        aligned.push({
          original: token.text,
          spoken: spoken,
          status: 'similar',
          distance
        });
        spokenIndex++;
      } else {
        // Skip this spoken word, try next
        aligned.push({
          original: token.text,
          status: 'incorrect'
        });
        // Don't increment spokenIndex - maybe next word matches
      }
    } else {
      aligned.push({
        original: token.text,
        status: 'skipped'
      });
    }
  }

  return aligned;
}
```

**视觉反馈设计**:
```
Original: "To be or not to be, that is the question."

Recitation display:
To  [be]  or  not to [be], that is the [question].

Legend:
✅ [be] - Correct (green text)
⚠️ [be] - Similar (yellow text, e.g., "bee")
❌ [question] - Incorrect (red text, e.g., "answer")
```

**评分算法**:
```typescript
function calculateMasteryScore(aligned: AlignedWord[]): number {
  const maskedWords = aligned.filter(w => w.status !== 'correct');

  if (maskedWords.length === 0) return 100;

  const attempted = maskedWords.filter(w => w.status !== 'skipped');

  if (attempted.length === 0) return 0; // No words attempted

  let correct = 0;
  let partial = 0;

  for (const word of attempted) {
    if (word.status === 'correct') {
      correct++;
    } else if (word.status === 'similar') {
      partial += 0.5; // Partial credit
    }
  }

  return Math.round((correct + partial) / attempted.length * 100);
}
```

**API 集成（Whisper-1）**:
```typescript
// Edge Function: transcribe-speech
async function transcribeAudio(audioBlob: Blob): Promise<string> {
  const formData = new FormData();
  formData.append('file', audioBlob, 'recording.webm');
  formData.append('model', 'whisper-1');
  formData.append('language', 'en');

  const response = await fetch('https://api.302.ai/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`
    },
    body: formData
  });

  const data = await response.json();
  return data.text;
}
```

#### F2.4 难度设置
**用户故事**:
> 作为一名用户，我想调整练习难度，以便逐步提升

**功能描述**:
- 三个难度级别：Easy, Medium, Hard
- Easy: 30% 遮蔽率
- Medium: 40% 遮蔽率（默认）
- Hard: 50% 遮蔽率
- 切换难度后自动重新遮蔽

**UI 设计**:
```
┌─────────────────────────────────────┐
│  Difficulty: ◉ Easy ○ Medium ○ Hard │
└─────────────────────────────────────┘
```

**默认设置**:
- 新用户：Medium
- 上次练习的设置

---

### F3: UI/UX 设计系统（P0 - 必须有）

#### F3.1 Neumorphism 设计风格

**设计原则**:
- 柔和的阴影创造深度感
- 凸起元素（按钮、卡片）：浅色阴影在左上，深色阴影在右下
- 凹陷元素（输入框）：内阴影效果
- 交互反馈：按下时切换到凹陷状态

**颜色定义**:
```css
:root {
  /* Background */
  --bg-color: #E0E5EC;

  /* Text */
  --text-main: #4A5568;
  --text-secondary: #718096;
  --text-muted: #A0AEC0;

  /* Shadows */
  --shadow-light: #ffffff;
  --shadow-dark: #a3b1c6;

  /* Accent Colors */
  --accent-primary: #667eea;
  --accent-secondary: #764ba2;

  /* Feedback Colors */
  --color-success: #16a34a;
  --color-warning: #f97316;
  --color-error: #dc2626;
  --color-info: #3b82f6;
}
```

**组件示例**:

**凸起按钮（neu-button）**:
```css
.neu-button {
  background: var(--bg-color);
  color: var(--text-main);
  border: none;
  border-radius: 12px;
  padding: 12px 24px;
  box-shadow:
    6px 6px 12px var(--shadow-dark),
    -6px -6px 12px var(--shadow-light);
  transition: all 0.2s ease;
  cursor: pointer;
}

.neu-button:hover {
  box-shadow:
    8px 8px 16px var(--shadow-dark),
    -8px -8px 16px var(--shadow-light);
}

.neu-button:active {
  box-shadow:
    inset 4px 4px 8px var(--shadow-dark),
    inset -4px -4px 8px var(--shadow-light);
}
```

**凹陷输入框（neu-pressed）**:
```css
.neu-input {
  background: var(--bg-color);
  border: none;
  border-radius: 12px;
  padding: 12px 16px;
  color: var(--text-main);
  box-shadow:
    inset 4px 4px 8px var(--shadow-dark),
    inset -4px -4px 8px var(--shadow-light);
  outline: none;
}

.neu-input:focus {
  box-shadow:
    inset 6px 6px 12px var(--shadow-dark),
    inset -6px -6px 12px var(--shadow-light),
    0 0 0 2px var(--accent-primary);
}
```

**卡片（neu-card）**:
```css
.neu-card {
  background: var(--bg-color);
  border-radius: 20px;
  padding: 24px;
  box-shadow:
    8px 8px 16px var(--shadow-dark),
    -8px -8px 16px var(--shadow-light);
  transition: transform 0.2s ease;
}

.neu-card:hover {
  transform: translateY(-2px);
  box-shadow:
    10px 10px 20px var(--shadow-dark),
    -10px -10px 20px var(--shadow-light);
}
```

#### F3.2 响应式布局

**断点定义**:
```css
/* Mobile First */
$breakpoint-sm: 640px;   /* Small tablets */
$breakpoint-md: 768px;   /* Tablets */
$breakpoint-lg: 1024px;  /* Laptops */
$breakpoint-xl: 1280px;  /* Desktops */
```

**移动端优先**:
- 默认样式针对 320px-640px
- 使用 Flexbox 和 Grid
- 最大宽度容器：1200px（桌面居中）

**关键布局**:
```
Mobile (<640px):
  - 单列布局
  - 底部导航栏
  - 全屏表单

Tablet (640px-1024px):
  - 两列布局（列表+详情）
  - 侧边导航栏

Desktop (>1024px):
  - 三列布局（导航+列表+详情）
  - 居中容器 max-width: 1200px
```

#### F3.3 深色模式

**切换机制**:
- 系统偏好检测（`prefers-color-scheme`）
- 手动切换开关
- 持久化到 localStorage

**深色颜色**:
```css
[data-theme="dark"] {
  --bg-color: #2d3748;
  --text-main: #e2e8f0;
  --text-secondary: #cbd5e0;
  --shadow-light: #3a4556;
  --shadow-dark: #1a202c;
}
```

#### F3.4 可访问性

**WCAG 2.1 AA 合规**:
- 颜色对比度 ≥4.5:1（正常文本）
- 颜色对比度 ≥3:1（大文本）
- 所有交互元素可键盘访问
- 焦点指示器清晰可见
- ARIA 标签完整

**键盘导航**:
- Tab: 前进焦点
- Shift+Tab: 后退焦点
- Enter/Space: 激活按钮
- Escape: 关闭对话框/模态框

**屏幕阅读器支持**:
```html
<!-- 示例：遮蔽单词 -->
<span
  class="masked-word"
  role="button"
  tabindex="0"
  aria-label="Masked word: to be"
  aria-pressed="false"
>
  <span aria-hidden="true">▭▭▭▭</span>
</span>
```

---

## 🚫 明确排除的功能

以下功能明确不在 MVP 范围内，将在后续迭代中考虑：

### 排除功能列表
1. **用户账号系统**（Phase 2）
   - Email 注册/登录
   - OAuth 社交登录
   - 用户配置文件

2. **云端同步**（Phase 2）
   - 数据云存储
   - 跨设备同步
   - 离线模式

3. **社交功能**（Phase 3）
   - 分享到社交媒体
   - 排行榜
   - 好友系统

4. **间隔重复算法**（Phase 3）
   - 复习提醒
   - 遗忘曲线调度
   - 复习日历

5. **高级统计**（Phase 3）
   - 学习分析
   - 进度图表
   - 详细报告

6. **付费订阅**（Phase 4）
   - 定价计划
   - 支付集成
   - 会员功能

7. **移动端原生应用**（Phase 4）
   - iOS 应用
   - Android 应用


---

## 📊 数据模型设计

### MVP 数据结构（localStorage）

```typescript
interface Article {
  id: string;                    // UUID v4
  title: string;                 // 用户输入或 AI 生成
  content: string;               // 原始文本内容
  createdAt: string;             // ISO 8601 timestamp
  updatedAt: string;             // ISO 8601 timestamp
  practices: PracticeRecord[];   // 练习记录数组
}

interface PracticeRecord {
  id: string;                    // UUID v4
  timestamp: string;             // ISO 8601 timestamp
  difficulty: 'easy' | 'medium' | 'hard';
  maskedWords: number;           // 遮蔽单词数
  masteryScore: number;          // 0-100
  duration: number;              // 秒
}

interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  difficulty: 'easy' | 'medium' | 'hard';
  language: 'en' | 'zh';
  maskProbability: number;       // 0.3, 0.4, 0.5
}

interface UserPreferences {
  autoSave: boolean;
  showHints: boolean;
  voiceEnabled: boolean;
}
```

### 数据存储策略

```typescript
// localStorage keys
const STORAGE_KEYS = {
  ARTICLES: 'recitura_articles',
  SETTINGS: 'recitura_settings',
  PREFERENCES: 'recitura_preferences',
  VERSION: 'recitura_version'
};

// 示例：保存文章
function saveArticle(article: Article): void {
  const articles = getArticles();
  articles.push(article);
  localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(articles));
}

// 示例：获取所有文章
function getArticles(): Article[] {
  const data = localStorage.getItem(STORAGE_KEYS.ARTICLES);
  return data ? JSON.parse(data) : [];
}
```

### 数据迁移计划

当迁移到云端时（Phase 2）：
1. 检测 localStorage 数据
2. 提示用户迁移到云端账号
3. 批量上传到 Supabase
4. 验证迁移成功
5. 清除本地数据（可选）

---

## 🔄 用户流程图

### 主流程：添加文本并练习

```mermaid
graph TD
    A[打开应用] --> B[查看文章库]
    B --> C{有文章?}
    C -->|否| D[显示空状态]
    D --> E[点击添加文本]
    C -->|是| F[显示文章列表]
    E --> G[输入内容]
    F --> H[选择文章]
    G --> I{使用AI生成标题?}
    I -->|是| J[调用302AI API]
    I -->|否| K[手动输入标题]
    J --> L[显示生成标题]
    L --> M{满意?}
    M -->|是| N[保存文章]
    M -->|否| O[重新生成]
    O --> J
    K --> N
    N --> H
    H --> P[进入练习模式]
    P --> Q[选择难度]
    Q --> R[智能遮蔽文本]
    R --> S[开始练习]
    S --> T{悬停查看?}
    T -->|是| U[显示原词]
    T -->|否| V{点击Recite?}
    U --> V
    V -->|是| W[开始语音识别]
    W --> X[实时显示转录]
    X --> Y[点击Stop]
    Y --> Z[计算掌握度]
    Z --> AA[显示分数]
    AA --> AB{再次练习?}
    AB -->|是| Q
    AB -->|否| AC[返回文章库]
```

### 次要流程：删除文章

```mermaid
graph TD
    A[文章列表] --> B[点击删除按钮]
    B --> C[显示确认对话框]
    C --> D{确认?}
    D -->|取消| E[返回列表]
    D -->|确认| F[删除文章]
    F --> G[显示成功Toast]
    G --> H[从列表移除]
```

### 错误处理流程

```mermaid
graph TD
    A[调用AI API] --> B{成功?}
    B -->|是| C[显示结果]
    B -->|否| D{错误类型}
    D -->|网络错误| E[显示网络错误提示]
    D -->|API超时| F[显示超时提示]
    D -->|API限流| G[显示稍后重试提示]
    E --> H[提供重试按钮]
    F --> H
    G --> H
    H --> I{用户重试?}
    I -->|是| A
    I -->|否| J[使用默认方案]
```

---

## 🧪 用户体验测试计划

### 测试目标
1. 验证核心价值假设
2. 发现可用性问题
3. 收集用户反馈

### 测试方法

#### 1. 可用性测试（Moderated Usability Testing）
**参与者**: 8-10 名目标用户
**场景**:
- Scenario 1: 添加一篇新文本并练习
- Scenario 2: 使用 AI 生成标题
- Scenario 3: 完成一次完整的语音练习
- Scenario 4: 删除不需要的文章

**指标**:
- 任务完成率
- 任务完成时间
- 错误率
- 满意度评分（SUS 量表）

#### 2. A/B 测试
**测试变量**:
- 遮蔽率（30% vs 40% vs 50%）
- AI 标题生成提示词
- 练习模式按钮位置

**成功指标**:
- 练习完成率
- 用户参与度
- 掌握度提升

#### 3. Beta 测试
**参与者**: 50-100 名早期用户
**周期**: 2-4 周
**反馈渠道**:
- 应用内反馈表单
- 每周用户访谈（5-10 人）
- Discord/Slack 社区

### 测试检查清单

#### 功能测试
- [ ] 所有核心功能正常工作
- [ ] AI API 调用成功率 >95%
- [ ] 语音识别准确率 >90%
- [ ] localStorage 数据正确保存

#### 兼容性测试
- [ ] Chrome (Mac, Windows, Linux)
- [ ] Safari (Mac, iOS)
- [ ] Firefox (Mac, Windows)
- [ ] Edge (Windows)

#### 性能测试
- [ ] 首屏加载时间 <3秒
- [ ] AI 响应时间 <5秒
- [ ] 语音识别延迟 <2秒
- [ ] 页面交互响应 <100ms

#### 安全测试
- [ ] 无 XSS 漏洞
- [ ] 无敏感数据泄露
- [ ] localStorage 数据加密（可选）

---

## 📈 成功指标与追踪

### MVP 成功定义

**必须达成（Must Have）**:
1. ✅ 获取 100+ 注册用户
2. ✅ 至少 50% 用户完成首次练习
3. ✅ 平均会话时长 >5 分钟
4. ✅ 核心功能可用性 >95%

**期望达成（Should Have）**:
1. 🎯 周活跃率 >30%
2. 🎯 7日留存率 >20%
3. 🎯 AI 功能使用率 >40%
4. 🎯 平均 NPS 分数 >30

**加分项（Nice to Have）**:
1. 🌟 自然增长（无付费推广）
2. 🌟 用户自发推荐
3. 🌟 社交媒体正面评价
4. 🌟 技术博客/Medium 文章

### 数据埋点计划

```typescript
// 事件追踪（使用 Google Analytics 或 Plausible）
interface AnalyticsEvent {
  category: string;
  action: string;
  label?: string;
  value?: number;
}

// 关键事件
const EVENTS = {
  // 文章管理
  ARTICLE_CREATED: { category: 'article', action: 'created' },
  ARTICLE_DELETED: { category: 'article', action: 'deleted' },
  ARTICLE_OPENED: { category: 'article', action: 'opened' },

  // AI 功能
  AI_TITLE_GENERATED: { category: 'ai', action: 'title_generated' },
  AI_TITLE_ACCEPTED: { category: 'ai', action: 'title_accepted' },
  AI_TITLE_REGENERATED: { category: 'ai', action: 'title_regenerated' },
  AI_ERROR: { category: 'ai', action: 'error' },

  // 练习
  PRACTICE_STARTED: { category: 'practice', action: 'started' },
  PRACTICE_COMPLETED: { category: 'practice', action: 'completed' },
  PRACTICE_ABANDONED: { category: 'practice', action: 'abandoned' },
  DIFFICULTY_CHANGED: { category: 'practice', action: 'difficulty_changed' },
  MASK_REGENERATED: { category: 'practice', action: 'mask_regenerated' },

  // 语音识别
  VOICE_RECITE_STARTED: { category: 'voice', action: 'recite_started' },
  VOICE_RECITE_STOPPED: { category: 'voice', action: 'recite_stopped' },
  VOICE_ERROR: { category: 'voice', action: 'error' },

  // UI 交互
  PEEK_USED: { category: 'ui', action: 'peek_used' },
  THEME_CHANGED: { category: 'ui', action: 'theme_changed' },
};
```

---

## 🚀 MVP 上线检查清单

### 技术准备
- [ ] 所有 P0 功能开发完成
- [ ] 单元测试覆盖率 >70%
- [ ] E2E 测试通过（关键路径）
- [ ] 性能测试达标
- [ ] 浏览器兼容性测试通过
- [ ] 响应式设计验证
- [ ] 可访问性审计通过

### 产品准备
- [ ] 产品文案完成
- [ ] Privacy Policy 上线
- [ ] Terms of Service 上线
- [ ] Landing Page 准备就绪
- [ ] 用户引导流程完成
- [ ] 错误提示文案优化

### 运营准备
- [ ] Google Analytics 配置
- [ ] 错误监控（Sentry）集成
- [ ] 反馈渠道设置（邮箱/表单）
- [ ] 社交媒体账号创建
- [ ] 发布计划确定
- [ ] 用户增长策略准备

### 法律合规
- [ ] GDPR 合规检查
- [ ] CCPA 合规检查
- [ ] 数据隐私声明
- [ ] Cookie 政策
- [ ] 用户数据删除流程

---

## 🔄 后续迭代规划

### MVP 验证决策树

```
MVP 发布后 4-6 周
    ↓
评估核心指标
    ↓
┌─────────────┬─────────────┬─────────────┐
│ PMF 达成    │ PMF 部分达成 │ PMF 未达成   │
│ (留存 >30%) │ (留存 20-30%)│ (留存 <20%) │
└─────────────┴─────────────┴─────────────┘
    ↓              ↓              ↓
进入 Phase 2    优化产品       调整方向
(云端化)      (3-4周)       (转型或放弃)
```

### 如果 PMF 达成（留存 >30%）
- ✅ 继续执行路线图 Phase 2
- ✅ 开始云端化开发
- ✅ 准备国内市场调研
- ✅ 招募更多用户（1,000+）

### 如果 PMF 部分达成（留存 20-30%）
- 🔍 深入用户访谈（20+ 人）
- 🔍 分析用户流失原因
- 🔍 A/B 测试关键功能
- 🔍 优化核心体验
- ⏸️ 暂停新功能开发
- ⏸️ 延后 Phase 2 启动

### 如果 PMF 未达成（留存 <20%）
- 🚨 重新评估产品定位
- 🚨 考虑转型（Pivot）
- 🚨 评估是否继续投入
- 🚨 可能的转型方向：
  - 专注细分市场（如仅支持诗歌）
  - 改变产品形态（如从工具变成内容平台）
  - 调整商业模式（如从 B2C 到 B2B）

---

## 📚 附录

### A. 技术术语表
- **P0**: Priority 0，必须有（Must Have）
- **P1**: Priority 1，应该有（Should Have）
- **P2**: Priority 2，可以有（Nice to Have）
- **PMF**: Product-Market Fit，产品-市场匹配度
- **MVP**: Minimum Viable Product，最小可行产品
- **DAU/WAU/MAU**: 日/周/月活跃用户
- **ASR**: Automatic Speech Recognition，自动语音识别
- **LLM**: Large Language Model，大语言模型

### B. 参考资料
- [The Mom Test](https://www.amazon.com/Mom-Test-entrepreneurs-talk-customers/dp/1449346570) - 用户访谈指南
- [Inspired](https://www.amazon.com/Inspired-How-Create-Tech-Products-ebook/dp/B0143USSLQ) - 产品管理最佳实践
- [Don't Make Me Think](https://www.amazon.com/Dont-Make-Think-Revisited-Usability/dp/0321965515) - 可用性设计
- [SuperMemo 算法](https://www.supermemo.com/en/blog/application-of-a-computer-to-improve-the-results-obtained-in-working-with-the-supermemo-method) - 间隔重复算法

### C. 相关文档
- [01-产品迭代路线图.md](./01-产品迭代路线图.md)
- [03-MVP详细技术方案.md](./03-MVP详细技术方案.md)
- [04-测试用例文档.md](./04-测试用例文档.md)

---

**文档所有者**: 产品团队
**审核周期**: 每周更新进度
**版本历史**:
- v1.0 (2025-12-28): MVP PRD 初始版本
