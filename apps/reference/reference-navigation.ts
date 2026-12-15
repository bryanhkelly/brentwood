export function pathFromHash(hash: string) {
  return hash.slice(1) || "/";
}

export function currentPath() {
  return pathFromHash(window.location.hash);
}

export function navigate(path: string) {
  window.location.hash = path;
}
