/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly REACT_APP_API_URL: string;
  readonly REACT_APP_ENABLE_API: string;
  readonly REACT_APP_API_COMING_SOON: string;
}

declare const __BUILD_TIME__: number;
declare const __GIT_COMMIT__: string;
