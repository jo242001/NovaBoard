/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MOCK_LATENCY_MS?: string;
  readonly VITE_MOCK_FAILURE_RATE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
