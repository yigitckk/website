---
title: "How much does chunk size change retrieval? A tiny, measured RAG ablation"
uploadDate: "2026-12-03"
category: "engineering-case-studies"
tags: ["RAG", "Retrieval", "Embeddings", "BM25", "Evaluation", "Python"]
summary: "300 SQuAD questions, 6 chunking schemes, BM25 vs a local embedding model. Holding context size fixed, ~100-word paragraphs win and 512-word chunks drop dense retrieval to 48%."
cover: "/images/blog/chunk-size/hit-within-budget.png"
coverAlt: "Share of 300 SQuAD questions whose answer is inside a 512-word retrieved context, by chunk size, BM25 vs dense. Same numbers as the explorer below."
---

# How much does chunk size change retrieval? A tiny, measured RAG ablation

Every RAG tutorial picks a chunk size (512 tokens, 1000 characters, "with 20% overlap") and moves on. I wanted to know how much that number matters, so I measured it on my laptop instead of guessing. No GPU, no API key, about two minutes of compute.

**Short answer:** it matters a lot, and *which* answer you get depends on how you measure. If you count "is the answer somewhere in the top 5 chunks", bigger chunks always look better. If you keep the amount of text handed to the LLM fixed, the picture flips: the ~100-word natural paragraphs win, and dense retrieval with 512-word chunks falls from 87% to **48%**.

## Setup

- **Corpus:** the first 10 Wikipedia articles of the [SQuAD v1.1](https://rajpurkar.github.io/SQuAD-explorer/) dev set (Super Bowl 50, Warsaw, Normans, Nikola Tesla, Computational complexity theory, Teacher, Martin Luther, Southern California, Sky (UK), Victoria (Australia)). 53,327 words. Each article is one long document.
- **Questions:** 300, sampled with seed 7 from those articles.
- **What counts as a hit:** a chunk is relevant only if its character span *covers the gold answer span* from the dataset. No string matching (which would also reward accidental mentions) and no LLM judge.
- **Chunking:** fixed windows of 32, 64, 128, 256 and 512 words (no overlap, never crossing articles), plus the natural SQuAD paragraph (mean 100.6 words).
- **Retrievers:**
  - **BM25** (k1 = 1.5, b = 0.75), implemented in about 20 lines of numpy.
  - **Dense:** `nomic-embed-text` (274 MB) served by a local Ollama 0.33.1, cosine similarity, with the model's `search_query:` / `search_document:` prefixes.
- **Hardware:** Intel i7-1255U laptop CPU. Embedding all 3,783 chunks took 88.5 s on the first run (cached after that); the whole ablation runs in 123 s cold and 6 s warm.

## Two ways to score the same run

**Hit@k** asks whether a relevant chunk is among the top k. **Hit within a 512-word budget** takes chunks in rank order until 512 words are filled (16 chunks of 32 words, 4 of 128, 1 of 512, about 4 paragraphs) and asks whether the answer made it in. The budget version is the one that matches how RAG is used: the context window and the per-token cost are fixed, and the chunk size decides how you spend them.

| Chunking | Chunks | BM25 hit@1 | Dense hit@1 | BM25 hit@5 | Dense hit@5 | BM25 hit @512 words | Dense hit @512 words |
|---|---:|---:|---:|---:|---:|---:|---:|
| 32 words | 1,671 | 48.0% | 52.0% | 66.7% | 73.7% | 79.0% | 83.7% |
| 64 words | 837 | 56.7% | 52.7% | 79.7% | 81.0% | 86.7% | 87.3% |
| 128 words | 421 | 65.7% | 52.7% | 88.0% | 81.7% | 85.3% | 77.7% |
| 256 words | 214 | 71.7% | 54.3% | 93.0% | 84.7% | 86.3% | 66.0% |
| 512 words | 110 | 76.3% | 48.3% | 94.7% | 85.3% | 76.3% | **48.3%** |
| paragraph (~100 words) | 530 | 73.3% | 70.3% | 91.3% | 91.3% | **90.0%** | **88.0%** |

With 300 questions, a single cell has a 95% margin of about ±4 to ±6 percentage points, so I only trust differences I checked with a paired bootstrap (10,000 resamples, same questions on both sides):

| Comparison (hit within the 512-word budget) | Difference | 95% CI |
|---|---:|---:|
| Dense: 64-word vs 512-word chunks | +39.0 pp | [+32.7, +45.3] |
| 512-word chunks: BM25 vs dense | +28.0 pp | [+21.3, +34.7] |
| Dense: paragraphs vs 128-word windows | +10.3 pp | [+5.7, +15.0] |
| BM25: paragraphs vs 64-word windows | +3.3 pp | [−0.3, +7.3] |
| Paragraphs: dense vs BM25 | −2.0 pp | [−6.3, +2.3] |
| 64-word windows: dense vs BM25 | +0.7 pp | [−3.7, +5.0] |

Explore the numbers and look at what each retriever actually returns for a few questions:

<iframe src="/demos/rag-chunk-size/index.html" title="Chunk size vs retrieval quality, measured results explorer" height="790"></iframe>

If the embed doesn't load, [open the demo on its own page](/demos/rag-chunk-size/index.html).

## What the numbers say

1. **Hit@k flatters big chunks.** BM25 hit@5 rises from 79.7% (64 words) to 94.7% (512 words), +15.0 pp [+11.0, +19.3]. But five 512-word chunks are 2,560 words of context against 320. The metric is rewarding the extra text, not better retrieval.
2. **At a fixed context budget, mid-size chunks win.** For both retrievers the budget score peaks somewhere between 64 words and the ~100-word paragraph, then falls. The fall is steep for the dense model.
3. **One embedding per 500 words is a blurry embedding.** Dense hit@1 hardly moves with chunk size (48–54% for all fixed windows), while BM25 hit@1 climbs from 48% to 76%. A single 768-number vector for a 485-word chunk averages several topics together; BM25 just counts more matching words. With 512-word chunks BM25 beats dense by 28 pp.
4. **Boundaries matter as much as size.** Paragraphs (about 100 words) beat fixed 128-word windows by 10.3 pp for dense retrieval. A window that cuts a paragraph in half splits the context that makes the answer findable.
5. **Dense was not better than BM25 here.** At the best settings the two are within noise (88.0% vs 90.0% on paragraphs). See the limits below for why this corpus favours keywords.

## The core of the code

```python
def relevant(chunks, q):  # gold = the chunk's span covers the answer span
    return np.array([c["doc"] == q["doc"] and c["start"] <= q["start"] and q["end"] <= c["end"]
                     for c in chunks])

# fixed context budget: take chunks in rank order while they fit
used, k = 0, 0
for idx in order:
    if k > 0 and used + words[idx] > BUDGET:
        break
    used += words[idx]; k += 1
hit_budget += first_relevant_rank <= k
```

The full script (about 190 lines plus a 30-line bootstrap: loader, chunkers, BM25, Ollama embedding with an on-disk cache, metrics, bootstrap) will be published on GitHub. It is deterministic: two runs gave identical numbers.

## Limits: read these before reusing the numbers

- **SQuAD is biased towards paragraph chunking.** Annotators wrote each question while reading one paragraph, so the gold answer always sits inside a paragraph and the wording often copies it. That helps both the paragraph chunker and BM25. Real documents (PDF manuals, tickets, contracts) don't come with clean question-shaped paragraphs.
- **Small corpus.** 10 articles, 53k words. With a million-chunk index, small chunks have many more near-duplicates to compete with.
- **One embedding model, no reranker, no overlap, no hybrid search.** Overlapping windows and a BM25 + dense hybrid are the obvious next ablations; I haven't measured them, so I'm not claiming anything about them.
- **Retrieval only.** I measured whether the answer reaches the context, not whether an LLM then answers correctly. Long, noisy contexts can also hurt generation; that's a separate experiment.
- **Words are not tokens.** I counted whitespace-separated words, not model tokens, so the budget is approximate in token terms.

## Takeaway

Don't pick a chunk size from a tutorial. Build a hundred or so question → gold-span pairs from your own documents, score **at a fixed context budget**, and compare at least one keyword retriever with your embedding model. On this data that took two minutes on a laptop CPU, and it changed the answer from "bigger is better" to "about a paragraph, cut at real boundaries".
