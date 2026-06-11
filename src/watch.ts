import chokidar from "chokidar";

export interface WatchHandle {
  close: () => Promise<void>;
}

export function watchFiles(paths: string[], onChange: () => void): WatchHandle {
  const watcher = chokidar.watch(paths, { ignoreInitial: true });
  watcher.on("change", onChange);
  watcher.on("add", onChange);
  watcher.on("error", (err) => {
    console.error("[watch] error:", err);
  });
  return {
    close: () => watcher.close(),
  };
}
