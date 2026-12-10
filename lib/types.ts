export type Category = "llm" | "image" | "video" | "tts" | "stt" | "decision";

export type Variant = {
  quant: string;
  gb: number; // LLMs: download size. Other categories: memory needed to run it
  gb_estimated?: boolean; // no source gave it: params × bits per weight for its precision (see data.ts)
  size_source?: string; // the host's file listing the size was summed from, pinned (npm run sizes)
  size_note?: string; // why a measured size sits outside the usual range for its precision (lib/memory.ts)
  cmd: string;
  platform?: "any" | "mac" | "nvidia" | "gpu"; // gpu: an NVIDIA or AMD graphics card, Windows or Linux
  // Runtimes that split a model across GPU memory, system RAM and SSD (Strata) state what they need
  // as GPU memory and RAM, not one size: any one of these runs it, those marked slow only slowly.
  needs?: { vram_gb: number; ram_gb: number; slow?: boolean }[];
  offload?: "experts"; // keeps the MoE experts in system RAM by design
  // For a 1- or 2-bit build: its publisher's own measurement against the full model, in one sentence, and where it is.
  quality?: { text: string; source: string };
  // A known problem with this build (e.g. a runtime that reads it wrongly), shown beside its command, and where it is stated.
  warning?: { text: string; source: string };
  source?: string;
  split?: boolean; // a GGUF published in several files (Ollama can't load these)
};

export type Api = {
  url: string;
  provider?: string;
  price_source?: string;
  price_note?: string;
  price_in?: number; // LLMs: USD per 1M tokens
  price_out?: number;
  price?: number; // other categories: USD per `unit`
  unit?: "image" | "video-second" | "1M-chars" | "audio-minute" | "1M-input-tokens";
  tps?: number; // LLMs: measured output tokens/sec
  tps_source?: string;
  speed?: number; // other categories: measured, in `speed_unit`
  speed_unit?: SpeedUnit;
  speed_source?: string;
};

export type Model = {
  id: string;
  name: string;
  provider: string;
  category?: Category; // default "llm"
  released?: string;
  released_source?: string;
  // preview: announced limited access, visible without claiming a public run route; app: available
  // only in the maker's own app or subscription (no API or download), named in `app`; research: a lab's
  // research model that was never offered to the public (it still anchors the scale, like retired ones).
  availability?: "preview" | "app" | "research";
  app?: string;
  availability_source?: string;
  source?: string;
  model_repo?: string;
  // Verified files or implementation, without claiming a tested local runtime or RAM requirement.
  access?: { kind: "weights" | "code" | "gated"; url: string; source: string; checked: string; revision?: string; note: string };
  identity_note?: string;
  open_weights: boolean;
  license?: string;
  license_source?: string;
  params_b?: number;
  params_b_source?: string;
  params_note?: string;
  active_b?: number;
  context_k?: number;
  context_source?: string;
  context_note?: string;
  api?: Api | null;
  local?: { variants: Variant[] } | null;
  kv?: Kv; // from data/kv.json, attached when the data loads
};
// A model's KV cache from its GGUF header: f16 bytes per token summed over full-attention layers,
// the same summed per sliding window ([bytes, window]), and the vocabulary size.
export type Kv = { full: number; swa?: [number, number][]; vocab?: number };

export type Result = {
  model: string;
  bench: string;
  score: number;
  source: string;
  by: "independent" | "lab" | "submitted";
  date?: string;
  note?: string;
  source_id?: string; // the data/sources.json entry the source URL falls under
  invalid?: string; // why this is a failed run, not a measurement of ability; shown, but kept out of scores
};

// kind "acc": score is a 0-1 fraction, `chance` is the guessing rate.
// kind "elo": score is an arena rating.
// kind "err": nonnegative error ratio (may exceed 1 with insertions), lower is better.
// Linear measurements (e.g. signed treatment effects) retain their raw units.
// latent_scale is a fixed unit conversion, never fitted to a desired ranking.
// Linear distances retain their published units with direction "lower".
export type Benchmark = { id: string; name: string; kind: "acc" | "elo" | "err" | "linear"; chance?: number; url: string; category?: Category; metric?: string; raw_scale_min?: number; raw_scale_max?: number; latent_scale?: number; direction?: "higher" | "lower"; unit?: string };

export type Scored = { id: string; g: number; pm: number; n: number; lab?: number }; // lab: legacy count of results without verified independent execution

export type SpeedUnit = "tok/s" | "s/image" | "s/video" | "x-realtime" | "ms/decision";

// A measured speed of one model on one machine.
export type Speed = {
  model: string;
  quant?: string;
  hardware: string;
  kind: "nvidia" | "amd" | "intel" | "apple" | "cpu";
  // Where the weights ran: all in GPU or unified memory, layers or MoE experts in system RAM, or streamed from an SSD.
  offload?: "none" | "layers" | "experts" | "ssd";
  machines?: number; // a run spread over several machines (llama.cpp RPC, exo, a cluster); never matched to one visitor's machine
  value: number;
  unit: SpeedUnit;
  engine?: string;
  settings?: string;
  source: string;
  note?: string;
};

export type Hardware = {
  id: string;
  name: string;
  smi_name?: string;
  kind: "nvidia" | "amd" | "intel" | "apple" | "cpu";
  tier?: "base" | "pro" | "max" | "ultra";
  memory_gb: number[] | null; // CPU memory bandwidth entries do not specify a RAM capacity.
  bandwidth_gbs: number;
  released?: string;
  released_source?: string;
  source: string;
  unified?: boolean; // a non-Apple chip whose GPU shares system RAM
};

// gpu "card": a graphics card with its own memory (NVIDIA, AMD or Intel).
// gpu "unified": a non-Apple chip whose GPU shares system RAM (DGX Spark, Ryzen AI Max).
export type Specs = { ram: number; vram: number; gpu: "apple" | "card" | "unified" | "none"; hw?: Hardware | null };
