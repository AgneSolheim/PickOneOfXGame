// XMLHttpRequest loader that works on file:// (no fetch, no Cache API).
export function loadBinary(url: string, timeoutMs = 8000): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'arraybuffer';
    xhr.timeout = timeoutMs;
    xhr.onload = () => {
      const buf = xhr.response as ArrayBuffer | null;
      // file:// reports status 0 on success.
      const ok = xhr.status === 200 || (xhr.status === 0 && !!buf && buf.byteLength > 0);
      if (ok && buf) resolve(buf);
      else reject(new Error(`Could not load ${url} (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error(`Could not load ${url}`));
    xhr.ontimeout = () => reject(new Error(`Timed out loading ${url}`));
    xhr.send();
  });
}

export async function loadText(url: string): Promise<string> {
  return new TextDecoder('utf-8').decode(await loadBinary(url));
}
