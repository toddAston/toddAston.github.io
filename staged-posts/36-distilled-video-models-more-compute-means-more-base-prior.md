---
title: "With Distilled Video Models, More Compute Means More Base Prior: Shipping a 13-Shot Animated Short in One Night"
slug: "distilled-video-models-more-compute-means-more-base-prior"
scarId: "SCAR-35"
pubDate: "2027-01-21"
kind: "essay"
pillar: "Velocity & Observability"
summary: "Four same-seed controlled-grid findings from shipping a 13-shot character-consistent animated short in one night with Flux Kontext, custom character LoRAs, and Wan 2.2 Lightning."
headlineMetric: "544p -> 640p and 4 -> 8 steps erased character identity; lead-clause prompt fixed 6/6 zooms -> 13/13 shots in 1 night"
provenance: "repos/animation commits 61f262e6, 4f4d30b6, 13666c16, fe5396b2, 365637cd (docs/pipeline_notes.md)"
featured: false
---

In conventional software and non-distilled diffusion pipelines, throwing higher native resolution and more inference steps at a render usually buys higher fidelity. While shipping all 13 shots of a character-consistent vertical animated short in a single night (Flux character LoRAs, Flux Kontext reference edits, and Wan 2.2 Lightning image-to-video), same-seed controlled grids proved the exact opposite: raising video resolution from 544x960 to 640x1136 or doubling denoising steps from 4 to 8 erased our characters' faces back into the base model's generic pretraining prior.

Treating the media pipeline like a deterministic systems problem (changing one variable per fixed-seed grid and recording every positive and negative verdict in `docs/pipeline_notes.md`) turned four apparent model blockers into a repeatable one-night production build (commit `365637cd`).

## 1. Step-Distilled Generators Have Sharp Interior Optima

Our cast featured four non-human characters trained as bespoke LoRAs (`bug-v1`, `piko-v1`, `mo-v1`, and `operator-v1`), each with strict visual invariants: Piko has solid glossy black eyes with no pupils or sclera, Mo is a flat lavender vinyl block, and the Operator is a porcelain bellhop with matte painted dot eyes.

At Wan 2.2 Lightning's initial draft setting (480x832, 81 frames, 4 steps), mid-clip frames around frame 40 went mushy and half-lidded. To sharpen facial detail, we ran a controlled three-rung resolution ladder and a step-count A/B holding the exact same input still, motion prompt, and random seed (commits `13666c16` and `fe5396b2`):

| Controlled Parameter | Runtime (81 frames) | Mid-Clip Identity (Frame 40 & Frame 75) | Verdict |
| --- | --- | --- | --- |
| 480x832, 4 steps | 2.1 min warm | Mushy, smeared face drift at frame 40; manic recovery at frame 75 | Draft fallback only |
| **544x960, 4 steps** | **2.5–3.0 min** (18.5 GB free RAM) | **Crisp, on-model faces at both frame 40 and frame 75** | **Production sweet spot** |
| 640x1136, 4 steps | >30s HTTP read stalls | Sharp pixels, but Piko grew white sclera, irises, eyelashes, and a generic cartoon face | Rejected (base-prior takeover) |
| 544x960, 8 steps (4/4 split) | 5.6 min | Generic toothy base-model grin overwrote character face by frame 40 | Rejected (more compute = more prior) |

Why did higher resolution and extra steps degrade character identity? Step-distilled 4-step generators (`wan22_lightning_i2v_high.safetensors` running at `cfg=1.0`, where negative prompts are mathematically inert) are calibrated specifically around a 4-step trajectory at moderate latent counts. Doubling the step budget to 8 or expanding spatial latents to 640x1136 gives the 14-billion-parameter base model extra capacity and extra denoising iterations to pull start-frame conditioning back toward its pretraining distribution.

The same boundary hit still generation: rendering `bug-v1` at 1024x1536 instead of its 1-megapixel training regime (832x1216) on an identical seed sprouted an off-model snout, iris rings, eyelashes, and an antenna rooted inside an ear.

Our production pipeline stayed strictly inside each model's interior optimum: 832x1216 stills fed into 544x960, 4-step Wan 2.2 Lightning renders fitted to the smallest `4k + 1` frame length per shot (49 frames rendered in 1.6 minutes versus 2.5 minutes for 81 frames, reclaiming 35 to 40 percent of episode GPU time). We then delegated 1080x1920 delivery sharpness to a deterministic post-pass with `RealESRGAN_x4plus_anime_6B` (55 seconds per 81-frame clip, razor-clean painted lines, zero identity drift).

## 2. Thin-Dataset Character LoRAs Point Up to Strength 1.1, Not 0.85

Diffusion folklore advises dialing character LoRA weights down to 0.8 or 0.85 to avoid overbaked textures. That advice assumes 50-image photorealistic datasets. Our supporting characters trained on compact synthetic sheets (10 variations for Mo; 9 images and 1,080 steps for the Operator).

In a paired 6-seed dose-response grid across strengths 0.85, 1.0, and 1.1 (commit `fe5396b2`), `strength_model = 0.85` collapsed both characters into Flux's human prior: Mo grew knitted sweaters and tie-dye shirts, while porcelain Operator seeds decayed into photorealistic men. Raising `strength_model` to 1.1 rescued wobbly seeds without harming clean ones, doubling Mo's clean-seed rate from 2/6 to 4/6 and lifting the Operator from 3/6 to 5/6 (97 percent shot reliability under pick-of-3).

## 3. Flux Kontext Was Not Bad at Camera Zooms: Clause Order Was

Early on, every direct close-up prompt against `piko-v1` and `mo-v1` failed: 15 of 15 Piko close-ups and 6 of 6 Mo close-ups rendered human children in character-colored hoodies, even on verbatim training captions. With T5 frozen during LoRA training, close-up portrait tokens triggered Flux's human-portraiture prior. Worse, asking Flux Kontext to zoom full-body variations during dataset builds failed 17 of 17 times, prompting us to build a geometric Pillow cropper (`pipeline_crop.py`).

Inspecting `DEFAULT_KONTEXT_PROMPT_TEMPLATE` in `pipeline/pipeline_prompts.py` exposed why:

```python
# Culprit: Flux ignores (word:1.5) weights; attention drops off by the trailing 4th clause
DEFAULT_KONTEXT_PROMPT_TEMPLATE = (
    "Change this character's face: {expression_phrasing}. "
    "Keep the exact same character: {identity_anchors}. "
    "Keep the same art style and plain pastel background. "
    "Show as a {framing} shot with the body {pose}."
)

# Fix (commit 61f262e6): 1 edit per pass, with camera zoom in the lead clause -> 6/6 obeyed
KONTEXT_ZOOM_PROMPT = (
    "Zoom in to a tight close-up of this character's face and upper shoulders, "
    "keeping the exact same character: {identity_anchors}. Keep the same art style."
)
```

Unlike SDXL, Flux ignores `(word:1.5)` parenthetical weights completely; **token position is the only emphasis lever**. Burying `{framing}` in sentence four starved it of attention. Separating expression and framing into single-purpose passes and moving the zoom instruction to sentence one (commit `61f262e6`) made Flux Kontext obey close-up framing **6 out of 6 times** across 3 phrasings and 2 shared seeds at native 1024x1024. Applying that same lead-clause rule with back-of-head anchors solved from-behind character turns on production night.

## 4. Acquitting a "Broken" LoRA Saved the Production Night

Hours before episode lock, an overnight vertical test rendered Bug with antennae collapsed across the face and rabbit ears. Rather than burning hours retraining `bug-v1` blind, we ran `pipeline_probe.py` across a 10-minute, 4-cell isolation grid (commit `4f4d30b6`):

1. Three fresh 832x1216 vertical seeds with the standard expression token: **3/3 canonical**.
2. Re-running the overnight script's exact seed (1525442778884): reproduced the rabbit deformation pixel-for-pixel.
3. Swapping the known-good expression token onto seed 1525442778884: still deformed.
4. Running the suspect expression token on a known-good seed: cleanest vertical render of the batch.

One unlucky seed roll without a pick-of-3 gate had masqueraded as weight corruption. Acquitting `bug-v1` in 10 minutes let us ship all 13 of 13 episode shots frame-decode verified before midnight (commit `365637cd`).

## Practical Takeaways

1. **Probe step-distilled models for interior optima instead of scaling resolution or steps up.** On 4-step generators like Wan 2.2 Lightning, 4 steps at 544x960 is a calibrated trajectory; add 1080x1920 sharpness downstream with `RealESRGAN_x4plus_anime_6B`.
2. **Put one edit per pass in the lead clause on Flux Kontext.** Because Flux ignores parenthetical weights, trailing instructions lose silently. Chain single-purpose passes and align identity anchors with the visible camera angle.
3. **Never retrain a LoRA on single-seed evidence.** Separate seed luck from model defects with a fixed-seed 3x3 probe (`pipeline_probe.py`) and render-3-pick-1 gating.
