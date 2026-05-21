# Project: Course-Aware AI Defense System

## 1. 项目一句话

一个文字版 AI 答辩系统。用户上传自己的作业、作业要求、评分标准，以及可选的课程资料后，系统通过多轮追问评估用户是否真正理解自己的作品，并将每次答辩表现沉淀为长期能力画像，用于判断作业提交准备度和闭卷考试准备度。

英文定位可以是：

> AI examiner for your coursework. It doesn’t give you answers. It finds out whether you can defend your own.

中文定位可以是：

> 不是帮你写作业，而是判断你能不能讲清楚自己的作业。

---

## 2. 核心问题

AI 工具让学生更容易产出作业、代码、论文和报告，但也带来了一个新的问题：

> 学生交出来的东西，不一定真的能解释清楚。

传统 AI 学习工具通常帮学生：

- 总结资料
- 生成笔记
- 解答问题
- 生成 flashcards
- 修改作文
- 辅助写代码

但它们很少反过来检查：

- 你是否真的理解自己的作业？
- 你能不能解释每个关键概念？
- 你能不能承受老师、TA 或面试官的追问？
- 你能不能把自己的答案和课程资料、作业要求、rubric 联系起来？
- 你是不是只是使用了听起来正确的术语，但实际上讲不清机制？

本项目的核心价值是让 AI 成为一个主动提问者和评估者，而不是单纯的答案生成器。

---

## 3. 产品不是做什么

这个项目不应该做成以下类型：

### 3.1 不是通用知识库

不做 IMA、NotebookLM、Notion AI、Obsidian AI 这类大型知识管理系统。

项目不应该重点解决：

- 多端文件同步
- 通用文档管理
- 大规模知识库搜索
- 全网资料整理
- 长期课程资料库搭建
- 通用 AI 问答

这些方向工程量大，而且大厂和成熟产品优势明显。

### 3.2 不是 AI 写作业工具

本产品不应该帮助用户生成最终作业答案，也不应该定位为代写、自动完成作业或考试作弊工具。

正确定位是：

> 用户已经有了自己的作品，系统帮助他检查自己能否解释、辩护和改进这份作品。

### 3.3 不是作弊检测工具

项目不应该以“检测 AI 生成内容”作为核心卖点。

更好的定位是：

> 无论作业过程中是否使用 AI，学生都应该能解释自己的提交内容。

### 3.4 不是语音口试产品

第一版只考虑文字，不做语音。

原因：

- 文字更容易保存和分析
- 文字更适合生成长期能力画像
- 文字交互工程量更低
- 文字回答更适合复盘
- 当前产品壁垒不在语音，而在问题质量、追问能力和评估协议

---

## 4. 产品应该做什么

本项目应该做成一个窄而强的 Defense Engine。

核心能力是：

1. 用户上传作业和上下文材料
2. 系统理解作业要求、rubric、学生作品和可选课程资料
3. 系统生成贴合作业的答辩问题
4. 系统根据用户回答进行追问
5. 系统识别用户是否真正理解
6. 系统生成本次作业的 Defense Readiness
7. 系统把表现沉淀成长期能力画像
8. 系统逐步判断用户对课程闭卷考试的准备程度

---

## 5. 项目核心概念

### 5.1 Defense Pack

第一版不做完整课程数据库，而是做一次性上下文包。

一个 Defense Pack 服务于一次作业、一次项目、一次报告或一次论文答辩。

Defense Pack 包含：

1. Student Work：用户自己的作业或作品，必需
2. Assignment Prompt：作业要求，强烈推荐
3. Rubric：评分标准，强烈推荐
4. Course Materials：相关课件、笔记、老师资料，可选

设计原则：

> Context is optional, but improves the defense.

也就是说：

| 用户上传内容 | 产品能力 |
|---|---|
| 只上传作品 | 通用理解检测 |
| 作品 + 作业要求 | 作业目标导向提问 |
| 作品 + 作业要求 + rubric | 评分标准导向提问 |
| 作品 + 作业要求 + rubric + 课件 | 课程语境导向提问 |

---

### 5.2 General Defense Mode

当用户没有上传课程资料时，系统基于以下内容提问：

- 学生作品
- 作业要求
- rubric

主要检查：

- 核心观点是否清楚
- 方法选择是否合理
- 证据是否支撑结论
- 代码或论证是否能解释
- 作品是否符合 rubric
- 哪些地方最容易被追问

---

### 5.3 Course-Grounded Defense Mode

当用户上传了课程资料时，系统额外参考：

- lecture slides
- course notes
- textbook excerpts
- lab manuals
- TA notes
- previous feedback
- sample answers
- FAQ

系统的问题会更像这门课里的真实 TA 或老师会问的问题。

例子：

普通问题：

> 你为什么选择这个方法？

课程语境问题：

> 你这里使用了 recursion。根据 Lecture 4 里讲到的 recursive decomposition，你的 base case 和 recursive case 分别是什么？为什么这个函数不会无限递归？

---

### 5.4 Defense Readiness

Defense Readiness 不是 AI 对作业质量的绝对评分，而是：

> 用户目前能否解释、辩护和展开自己的作业。

它应该显示为进度条或百分比，但必须谨慎表达。

推荐名称：

- Assignment Defense Readiness
- Course Readiness
- Closed-book Exam Readiness Estimate

避免使用：

- 预计成绩
- 保证能考多少分
- 绝对掌握度

---

### 5.5 Long-Term Ability Profile

每次答辩结束后，系统不只是生成一次性报告，而是把用户表现沉淀为长期能力画像。

长期能力画像可以包括：

- 概念掌握情况
- 推理能力
- 表达能力
- 作业执行模式
- 闭卷考试风险点
- 反复出现的弱点

这个能力画像不是一次生成，而是通过多个 Defense Sessions 逐步积累。

---

## 6. 目标用户

### 6.1 第一目标用户

大学生，尤其是：

- CS 学生
- Data Science 学生
- 写 essay / lab report / project report 的学生
- 经常使用 ChatGPT、Claude、Codex 等 AI 工具辅助完成作业的学生
- 需要准备 presentation、project demo、office hour 或面试的学生

### 6.2 早期最适合切入的场景

建议优先选择：

> CS / Data Science Project Defense

原因：

1. 代码项目更容易结构化分析
2. 学生大量使用 AI / Codex 写代码
3. 学生经常能写出来但讲不清楚
4. 项目解释能力直接影响课程评分和面试
5. repo、README、assignment prompt、rubric 都比较适合被系统分析

之后可以扩展到：

- Essay Defense
- Lab Report Defense
- Presentation Q&A Defense
- Research Proposal Defense
- Portfolio / Resume Project Defense

---

## 7. 用户核心流程

### 7.1 Dashboard

用户进入主界面后，不应该看到一个空聊天框，而应该看到学习状态面板。

Dashboard 包含：

1. 历史 Defense Sessions
2. 每个作业的 Defense Readiness
3. 课程维度的 readiness
4. 反复出现的 weak spots
5. 推荐下一步练习
6. 可选：闭卷考试准备度估计

示例：

```text
Welcome back.

Overall Course Readiness
CS 101: 68%
ECON 101: 74%
WRIT 120: 61%

Recent Defense Sessions
- CS 101 Assignment 3: Recursion Project — 78%
- ECON 101 Essay 2: Price Controls — 68%
- BIO 1A Lab Report: Enzyme Activity — 72%

Recurring Weak Spots
1. Explaining mechanisms
2. Handling edge cases
3. Connecting answers to rubric
4. Avoiding vague language

Recommended Next Practice
- Re-practice CS 101 Question 4: time complexity
- Start closed-book mode for ECON 101 elasticity
- Review WRIT 120 counterargument questions
```

---

### 7.2 Create Defense Session

用户创建一次新的答辩。

页面结构：

```text
Create a Defense Pack

1. Upload your work
   Required
   Examples: essay, report, README, code zip, notebook, slides

2. Upload assignment prompt / rubric
   Recommended
   This helps the examiner understand what your instructor is asking for.

3. Upload related course materials
   Optional
   Examples: lecture slides, notes, readings, TA materials, previous feedback

4. Choose defense style
   - Friendly TA
   - Strict Professor
   - Interviewer
   - Brutal Follow-up

5. Start Defense
```

---

### 7.3 Pre-Defense Analysis

正式提问前，系统先给出一个简短分析，证明它理解了当前材料。

示例：

```text
I found:

Main topic:
- Dynamic programming implementation

Assignment requirements:
- Correctness
- Time complexity explanation
- Edge case handling

Course concepts detected:
- Recursion
- Memoization
- Big-O analysis

Likely weak spots:
- You did not explain why memoization reduces repeated computation
- Your edge case for empty input is unclear
- Your README does not mention complexity
```

这一步非常重要，因为它让用户感到系统不是随机问问题，而是真的读懂了材料。

---

### 7.4 Defense Session

系统逐题提问。

每个问题应该包含：

- 问题正文
- 问题目的
- 难度
- 关联来源：作业要求、rubric、课程材料或学生作品
- 用户回答框
- AI 反馈
- 可选追问

示例：

```text
Question 1
Explain your project in 60 seconds. What problem does it solve, and what is your main approach?

Purpose:
Tests whether you can summarize your work clearly before going into details.
```

用户回答后，AI 不应该直接进入下一题，而应该根据回答质量决定：

- 接受并进入下一题
- 继续追问
- 要求举例
- 要求解释机制
- 要求引用自己作品中的具体部分
- 降低难度重新问
- 标记为 weak spot

示例追问：

```text
Your answer explains the goal, but not the mechanism.

Follow-up:
You mentioned "optimization." What exactly is being optimized, and where in your code does that happen?
```

---

### 7.5 Defense Report

答辩结束后生成报告。

报告应包括：

1. 总体 Defense Readiness
2. 分维度评分
3. 答得好的地方
4. 薄弱点
5. 被追问后暴露的问题
6. 需要复习的课程资料
7. 建议下一轮练习
8. 对长期能力画像的更新

示例：

```text
Defense Report

Overall Readiness: 72 / 100
Confidence: Medium

Strong Areas:
- You can explain the high-level goal clearly
- You understand the assignment requirements
- You can identify the main function of your implementation

Weak Areas:
- You use the term "memoization" but cannot explain the repeated subproblem structure
- You did not connect your implementation to the rubric's efficiency criterion
- You struggled to explain edge cases

Review Before Submitting:
- Lecture 5: Memoization
- Rubric section: Time complexity
- Your function solveProblem(), lines 42–68

Suggested Next Practice:
- Re-answer Question 3
- Practice explaining time complexity in under 90 seconds
- Add an explanation of empty input handling to your README
```

---

## 8. 产品核心功能

### 8.1 文件上传与分类

支持用户上传：

- PDF
- DOCX
- TXT
- Markdown
- code files
- ZIP
- Jupyter Notebook
- slides

第一版可以先支持：

- PDF
- TXT / Markdown
- DOCX
- ZIP 或 GitHub repo URL 后置

每个文件需要被分类为：

```text
student_work
assignment_prompt
rubric
course_material
previous_feedback
```

---

### 8.2 作业理解

系统需要回答：

- 这次作业要求学生完成什么？
- 评分标准是什么？
- 需要展示哪些概念和能力？
- 哪些地方最可能扣分？
- 是否有明确禁止或限制 AI 使用？

---

### 8.3 学生作品理解

系统需要分析：

- 学生作品的核心观点 / 方法 / 代码结构是什么？
- 使用了哪些课程概念？
- 有哪些关键 claim？
- 有哪些证据或实现支撑？
- 哪些地方解释不足？
- 哪些地方看起来容易被追问？
- 哪些地方和 rubric 对齐或不对齐？

---

### 8.4 课程资料 grounding

如果用户上传了课程资料，系统需要：

- 检索与当前作业相关的 lecture chunks
- 找出课程中对相关概念的定义和例子
- 判断学生作品是否和课程讲法一致
- 让问题引用课程材料
- 将薄弱点映射回具体课程资料

---

### 8.5 问题生成

问题不应该随机生成，而应该遵循 Defense Protocol。

每个问题应该有结构化字段：

```json
{
  "question": "...",
  "purpose": "...",
  "source": "rubric / assignment / lecture / student_work",
  "difficulty": "basic / medium / hard",
  "concepts_tested": ["..."],
  "skills_tested": ["..."],
  "expected_answer_elements": ["..."],
  "follow_up_strategy": "ask_for_mechanism / ask_for_evidence / ask_for_example / ask_for_edge_case"
}
```

---

### 8.6 动态追问

AI 的核心不是问完一个问题就打分，而是根据用户回答动态追问。

追问类型：

1. Mechanism Follow-up
   - “你说 X 导致 Y，中间机制是什么？”

2. Evidence Follow-up
   - “你的证据来自哪里？它如何支持这个结论？”

3. Specificity Follow-up
   - “你用了‘更高效’这个词，具体哪一步更高效？”

4. Edge Case Follow-up
   - “如果输入为空，会发生什么？”

5. Counterexample Follow-up
   - “有没有一种情况会让你的结论不成立？”

6. Course Connection Follow-up
   - “这个解释如何对应 Lecture 3 里老师讲的概念？”

7. Rubric Follow-up
   - “rubric 要求解释 time complexity，你的回答覆盖了吗？”

---

### 8.7 空话识别

系统应该识别用户回答中的 vague language。

典型空话包括：

- “提高效率”
- “更加鲁棒”
- “优化性能”
- “更合理”
- “用户体验更好”
- “这个方法更适合”

如果用户没有解释机制，系统应追问：

```text
Your answer uses broad terms such as "efficient" and "robust," but does not explain the mechanism. Please identify which part of your implementation improves efficiency and why.
```

---

### 8.8 分数和进度条

第一版可以有以下评分维度：

| 维度 | 含义 |
|---|---|
| Concept Understanding | 是否理解核心概念 |
| Work Explanation | 是否能解释自己的作品 |
| Evidence / Reasoning | 是否能解释证据和推理链 |
| Rubric Alignment | 是否符合评分标准 |
| Course Grounding | 是否能联系课件内容 |
| Follow-up Resilience | 被追问后是否还能答清楚 |
| Specificity | 回答是否具体，是否避免空话 |

总分可以是 weighted average，但必须带 confidence。

示例：

```text
Assignment Defense Readiness: 74%
Confidence: Medium
Based on: 8 questions, 5 follow-ups, 3 uploaded context files
```

---

## 9. 长期能力画像

### 9.1 第一版不要做太复杂

第一版不需要完整的 Personal Learning Twin。

建议先做：

> Recurring Weak Spots

每次答辩后，把用户暴露出的弱点打标签并存储。

常见 weak spot tags：

```text
vague_answer
missing_evidence
weak_mechanism
poor_course_connection
edge_case_gap
rubric_misalignment
definition_unclear
counterargument_weak
complexity_unclear
cannot_explain_code
insufficient_examples
```

Dashboard 展示：

```text
Your recurring weak spots:
- Missing mechanism explanation: appeared in 4 sessions
- Vague terminology: appeared in 3 sessions
- Edge case gaps: appeared in 2 sessions
```

---

### 9.2 后续能力画像维度

长期可以扩展为五类画像。

#### A. Concept Mastery

用户对课程概念的掌握情况。

示例：

```text
Recursion: Developing
Memoization: Weak
Big-O Analysis: Medium
Graph Traversal: Strong
```

#### B. Reasoning Skills

用户推理能力。

示例：

```text
Evidence-based reasoning: Medium
Mechanism explanation: Weak
Counterargument handling: Weak
Transfer to new cases: Strong
```

#### C. Communication Skills

用户解释能力。

示例：

```text
High-level summary: Strong
Precise terminology: Medium
Avoiding vague language: Weak
Step-by-step explanation: Medium
```

#### D. Assignment Execution Pattern

用户做作业时反复出现的问题。

示例：

```text
Common pattern:
- Finishes the product but under-explains why choices were made
- Often omits edge cases
- Uses course terms without defining them
```

#### E. Exam Risk Areas

用户闭卷考试可能出问题的地方。

示例：

```text
High-risk exam areas:
- Applying concepts to unfamiliar examples
- Explaining why, not just what
- Comparing two methods
- Solving variants without notes
```

---

## 10. 闭卷考试准备度

闭卷考试准备度不是预测成绩，而是估计：

> 用户能否在没有资料的情况下调用、解释、迁移和应用课程知识。

推荐名称：

> Closed-book Exam Readiness Estimate

不要叫：

- Predicted exam score
- Final grade prediction
- Guaranteed readiness

### 10.1 Closed-book Mode

这是后续功能，不一定第一版就做。

特点：

- 不允许用户参考上传资料回答
- 系统根据课程概念生成问题
- 问题更偏考试型，而不是作业答辩型

问题类型：

- 定义题
- 应用题
- 变形题
- 反例题
- 对比题
- 解释题
- 推导题
- 代码手写题
- 概念迁移题

示例：

```text
不用看资料，解释 recursion 和 iteration 的区别。
```

```text
如果递归函数没有 base case，会发生什么？
```

```text
给定这个函数，请判断时间复杂度并解释原因。
```

---

## 11. AI Pipeline

### 11.1 Document Intake

输入：

- student_work
- assignment_prompt
- rubric
- course_materials

处理：

- 文件解析
- 文本提取
- chunking
- metadata 标注
- embedding
- 临时 session-level RAG

重要原则：

> 第一版不做长期大知识库，只做 session-level context pack。

---

### 11.2 Assignment Analyzer

目标：理解作业要求。

输出：

```json
{
  "assignment_goal": "...",
  "required_outputs": ["..."],
  "rubric_criteria": ["..."],
  "skills_required": ["..."],
  "common_failure_modes": ["..."],
  "ai_use_constraints": "..."
}
```

---

### 11.3 Submission Analyzer

目标：理解学生作品。

输出：

```json
{
  "main_claims_or_components": ["..."],
  "methods_used": ["..."],
  "concepts_detected": ["..."],
  "evidence_or_implementation": ["..."],
  "possible_weak_spots": ["..."],
  "rubric_alignment_gaps": ["..."]
}
```

---

### 11.4 Course Grounding

如果有课程资料，则检索相关内容。

输出：

```json
{
  "relevant_course_concepts": ["..."],
  "source_chunks": [
    {
      "material": "Lecture 5",
      "page": 12,
      "concept": "memoization",
      "summary": "..."
    }
  ],
  "course_specific_question_angles": ["..."]
}
```

---

### 11.5 Defense Planner

生成完整问题计划。

输出：

```json
{
  "session_goal": "...",
  "question_sequence": [
    {
      "id": "q1",
      "question": "...",
      "purpose": "...",
      "difficulty": "basic",
      "source_basis": ["assignment_prompt", "student_work"],
      "concepts_tested": ["..."],
      "skills_tested": ["..."],
      "expected_answer_elements": ["..."],
      "follow_up_strategy": "ask_for_mechanism"
    }
  ]
}
```

---

### 11.6 Live Examiner

每轮用户回答后，系统执行：

1. 评估回答质量
2. 判断是否具体
3. 判断是否解释机制
4. 判断是否对齐 rubric
5. 判断是否引用了自己的作品或课程资料
6. 判断是否需要追问
7. 记录 weak spot
8. 更新本次 session 状态

输出：

```json
{
  "answer_quality": {
    "correctness": 0.7,
    "specificity": 0.5,
    "mechanism": 0.4,
    "rubric_alignment": 0.6,
    "course_grounding": 0.5
  },
  "feedback": "...",
  "needs_follow_up": true,
  "follow_up_question": "...",
  "weakness_tags": ["weak_mechanism", "vague_answer"]
}
```

---

### 11.7 Report Generator

答辩结束后生成：

- 总体 readiness
- 分维度评分
- confidence level
- strong areas
- weak areas
- evidence-based feedback
- recommended review materials
- next practice plan
- profile updates

---

## 12. 数据结构

### 12.1 核心表

```text
users
courses
defense_sessions
documents
document_chunks
questions
answers
evaluations
concepts
skills
user_weak_spots
user_concept_mastery
user_skill_profiles
recommendations
```

---

### 12.2 defense_sessions

```text
id
user_id
course_id
assignment_title
mode
status
readiness_score
confidence_level
created_at
updated_at
```

---

### 12.3 documents

```text
id
user_id
session_id
course_id
file_name
file_type
document_role
  - student_work
  - assignment_prompt
  - rubric
  - course_material
  - previous_feedback
storage_url
created_at
```

---

### 12.4 document_chunks

```text
id
document_id
session_id
course_id
chunk_text
embedding
page_number
section_title
concept_tags
created_at
```

---

### 12.5 questions

```text
id
session_id
question_text
purpose
difficulty
source_basis
concepts_tested
skills_tested
expected_answer_elements
order_index
created_at
```

---

### 12.6 answers

```text
id
question_id
session_id
user_id
answer_text
created_at
```

---

### 12.7 evaluations

```text
id
answer_id
session_id
correctness_score
specificity_score
mechanism_score
rubric_alignment_score
course_grounding_score
follow_up_resilience_score
feedback
needs_follow_up
follow_up_question
weakness_tags
evidence_summary
created_at
```

---

### 12.8 user_weak_spots

```text
id
user_id
course_id
weakness_tag
count
last_seen_at
evidence_examples
```

---

### 12.9 user_concept_mastery

```text
id
user_id
course_id
concept_name
mastery_score
confidence_level
questions_tested
last_updated_at
evidence_examples
```

---

## 13. UI 页面规划

### 13.1 V0 三个页面

第一版只做三个页面即可。

#### Page 1: Dashboard

功能：

- 展示历史 Defense Sessions
- 展示每项作业的 Defense Readiness
- 展示 recurring weak spots
- 展示推荐下一步练习
- 创建新的 Defense Session

#### Page 2: Create Defense Session

功能：

- 上传 student work
- 上传 assignment prompt / rubric
- 可选上传 course materials
- 选择 defense style
- 开始分析

#### Page 3: Defense Session

功能：

- 展示问题
- 用户文字回答
- AI 反馈
- AI 追问
- 跳到下一题
- 结束答辩
- 查看报告

---

### 13.2 后续页面

#### Assignment Detail Page

展示某次作业的详细报告。

内容：

- 总体 readiness
- 分项 readiness
- 问答历史
- 每个问题的反馈
- 推荐复习材料
- 重新练习按钮

#### Course Profile Page

展示某门课长期画像。

内容：

- Course Readiness
- 概念掌握度
- weak spots
- 最近 session
- closed-book readiness

#### Closed-book Practice Page

用于期末复习。

内容：

- 根据课程资料和历史表现生成问题
- 不依赖某一次作业
- 更像考试前模拟问答

---

## 14. MVP 功能范围

### 14.1 P0 必须做

- 用户登录
- 创建 Defense Session
- 上传 student work
- 上传 assignment prompt / rubric
- 可选上传 course materials
- 文件解析
- session-level RAG
- 生成 defense questions
- 文字回答
- AI 反馈和追问
- 生成 defense report
- Dashboard 历史记录
- Assignment Readiness 进度条
- weak spot 标签记录

---

### 14.2 P1 可以较快加入

- 选择 defense style
- 每个问题显示 source basis
- 回答分维度评分
- 重新练习某个问题
- 导出报告
- 课程维度聚合
- confidence level
- 简单 concept mastery

---

### 14.3 P2 后续再做

- 语音答辩
- GitHub repo 导入
- Canvas / Blackboard / Moodle 集成
- 老师端
- 共享课程资料包
- 完整课程知识库
- 完整 Personal Learning Twin
- 闭卷考试模拟
- 多人班级 analytics

---

## 15. 推荐技术栈

### 15.1 前端

- Next.js
- React
- Tailwind CSS
- shadcn/ui

### 15.2 后端

- Next.js API Routes 或 FastAPI
- Supabase / Postgres
- Supabase Auth
- Supabase Storage

### 15.3 AI / RAG

- OpenAI API 或其他 LLM API
- Embeddings
- pgvector / Supabase Vector
- PDF / DOCX parser
- code parser 后续加入

### 15.4 文件处理

- PDF text extraction
- DOCX extraction
- Markdown / TXT direct parse
- ZIP handling 后续加入
- Jupyter Notebook parse 后续加入

---

## 16. 产品壁垒

真正壁垒不在数据库，而在 Evaluation Protocol。

### 16.1 Course-grounded Question Generation

问题必须来自：

- 用户作品
- 作业要求
- rubric
- 可选课程资料

不是通用 AI 随便问。

### 16.2 Rubric-aware Evaluation

系统要能判断用户回答是否符合评分标准。

### 16.3 Adaptive Follow-up

根据用户回答动态追问，不是固定题库。

### 16.4 Bluff Detection

识别空话、套话、术语堆砌。

### 16.5 Long-term Weakness Tracking

把一次次答辩中的弱点沉淀为长期画像。

### 16.6 Exam Readiness Estimate

长期根据用户表现判断闭卷考试准备度，而不是只服务于单次作业。

---

## 17. 项目路线图

### V0: 单次文字答辩

目标：证明系统能根据用户上传的作业和资料问出高质量问题。

功能：

- 上传资料
- 生成问题
- 用户回答
- AI 反馈
- AI 追问
- 生成报告

---

### V1: Dashboard + 作业 Readiness

目标：把产品从一次性工具变成可持续使用的学习面板。

功能：

- 历史记录
- 每项作业 readiness
- recurring weak spots
- 推荐下一步练习

---

### V2: Course Profile

目标：开始形成课程维度的长期画像。

功能：

- 每门课 readiness
- 概念标签
- 概念掌握度
- 跨作业 weak spot 聚合

---

### V3: Closed-book Exam Mode

目标：从作业答辩扩展到期末复习。

功能：

- 根据课程资料和历史表现生成考试型问题
- 不依赖单次作业
- 估计 closed-book readiness

---

### V4: Code / Repo Defense

目标：强化 CS / Data Science 垂直场景。

功能：

- GitHub repo 导入
- 代码结构分析
- README 分析
- 函数级追问
- complexity / edge case / test coverage 检查

---

### V5: Teacher / Course Mode

目标：进入 B2B2C 场景。

功能：

- 老师创建 assignment defense bot
- 上传官方 rubric 和 course materials
- 学生练习答辩
- 老师查看 aggregate weak spots
- 不默认暴露单个学生对话，降低监控感

---

## 18. 关键产品原则

### 18.1 不帮用户完成作业

系统不应该替用户写最终答案，而是帮助用户发现自己是否理解。

### 18.2 上下文可选，但越多越准

不强制用户上传完整课程资料。

### 18.3 先做 session-level context，不做大知识库

避免工程量膨胀，避免和 IMA / NotebookLM 正面竞争。

### 18.4 进度条是 readiness，不是成绩预测

所有分数都应带有 confidence 和 evidence。

### 18.5 每个判断都尽量可追溯

长期画像里的判断要能追溯到具体回答和具体 session。

### 18.6 核心不是聊天，而是评估循环

普通 AI 产品是：

```text
用户问 AI → AI 回答
```

本产品是：

```text
AI 问用户 → 用户暴露问题 → AI 追问 → 系统更新画像 → 下一次问得更准
```

---

## 19. 风险与注意事项

### 19.1 评分可信度风险

AI 评分可能不稳定。

解决方式：

- 不承诺绝对分数
- 使用 confidence level
- 给出 evidence-based feedback
- 尽量保留用户原始回答和 AI 评价依据

### 19.2 学术诚信风险

产品不能被设计成代写或作弊工具。

解决方式：

- 明确不生成最终提交答案
- 强调理解、解释、答辩
- 可加入 AI use disclosure 支持
- 避免考试中实时使用场景

### 19.3 工程量膨胀风险

如果做成大知识库，工程量会失控。

解决方式：

- 第一版只做 Defense Pack
- 不做多端知识库
- 不做共享课程库
- 不做完整课程管理系统

### 19.4 与大厂产品竞争风险

IMA、NotebookLM、Notion AI 等产品可能覆盖部分知识库能力。

解决方式：

- 不做知识库本身
- 专注 Defense Engine
- 专注 rubric-aware evaluation
- 专注 adaptive follow-up
- 专注长期能力画像

---

## 20. 可能的产品命名

可选名称：

- DefendIt
- CourseDefense AI
- VivaCourse
- Defense Pack
- Before You Submit
- Explain My Work
- AI Examiner
- Coursework Defense

推荐早期名称：

> DefendIt

推荐 slogan：

> Don’t just submit it. Defend it.

中文：

> 不只是完成作业，而是讲得清楚。

---

## 21. 最小可行版本总结

最小可行版本应该只有一个目标：

> 用户上传一次作业相关材料后，系统能问出明显比通用 ChatGPT 更贴合作业、更像 TA、更能暴露理解漏洞的问题。

第一版成功标准：

1. 用户觉得问题确实贴合作业
2. 用户觉得 AI 追问暴露了自己没想清楚的地方
3. 用户愿意在提交作业前再次使用
4. 用户愿意上传 rubric 或课件来让问题更准
5. 用户觉得 dashboard 上的 weak spots 有参考价值

---

## 22. 最推荐的第一阶段开发顺序

1. 搭建 Next.js 项目和 Supabase
2. 实现用户登录
3. 实现 Defense Session 创建
4. 实现文件上传和分类
5. 实现文本解析和 chunking
6. 实现基础 RAG 检索
7. 实现 Assignment Analyzer
8. 实现 Submission Analyzer
9. 实现 Defense Planner
10. 实现文字问答界面
11. 实现 Live Examiner 追问
12. 实现 Defense Report
13. 实现 Dashboard 历史记录
14. 实现 weak spot 聚合
15. 实现 readiness 进度条

---

## 23. 当前版本的产品定义

最终可以把当前项目定义为：

> 一个文字版 AI 答辩系统。用户上传作业、作业要求和可选课程资料后，系统通过多轮追问评估用户是否真正理解自己的作品，并把每次表现累积成长期能力画像，用于判断作业提交准备度和课程闭卷考试准备度。

这就是当前讨论形成的最清晰版本。
