In standard ML and rendering, throwing higher resolution and more inference steps at a job usually improves quality.

While shipping a 13-shot character-consistent animated short in a single night (Flux character LoRAs, Flux Kontext, and Wan 2.2 Lightning), same-seed controlled grids proved the exact opposite: raising video resolution from 544x960 to 640x1136 or doubling steps from 4 to 8 erased our characters' faces back into the base model's generic pretraining prior.

Four controlled-grid findings (commits `61f262e6` through `365637cd`) turned multi-day blockers into a one-night ship:

1. **Step-distilled interior optima:** On 4-step Wan 2.2 Lightning (`cfg=1.0`), 544x960 at 4 steps held crisp character faces at frames 40 and 75. Pushing to 640x1136 or 8 steps gave the 14B base model room to overwrite custom start-frame eyes with generic cartoon sclera and toothy grins. Delivery sharpness came from `RealESRGAN_x4plus_anime_6B` post-upscaling (55s per 81-frame clip), not larger latents.
2. **Thin-dataset LoRA weights point up (1.1, not 0.85):** On 9-to-10-image character datasets, `strength_model = 0.85` collapsed non-human characters into photoreal humans; 1.1 doubled clean-seed rates without overbaking.
3. **Clause-position attention drop:** Flux Kontext failed 17/17 camera zooms when framing sat in sentence four:

```python
# Trailing 4th clause: ignored 17/17 times (Flux ignores parenthetical weights)
"...Keep the same art style. Show as a {framing} shot with the body {pose}."

# Lead-clause single-edit pass: obeyed 6/6 times at native 1024x1024
"Zoom in to a tight close-up of this character's face and upper shoulders..."
```

4. **Acquitting a "broken" LoRA:** Before spending hours retraining `bug-v1` over a deformed vertical render, a 4-cell fixed-seed probe (`pipeline_probe.py`) proved in 10 minutes it was 1 unlucky seed roll, letting us ship all 13/13 shots before midnight.
